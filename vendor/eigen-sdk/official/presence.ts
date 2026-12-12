import type { OfficialModuleContext } from './module'

/**
 * Presence for official modules (plan/phase-module-repos.md, wave 5 groundwork for Messages): who is
 * online, in a call, on "Do not disturb", and where they work.
 *
 *  - The tracker (`PresenceTracker`, below) is the one implementation: the core's process-wide
 *    presence ($lib/server/presence, which re-exports it from here) and a module's specs construct
 *    the same class. Pure and in memory.
 *  - The process's live tracker and the stored "Share where I am" switches are the core's: a module
 *    reads them with `presenceOf(ctx)` (the host injects `ctx.presence`; fails loud without one).
 *  - Where shapes (`WhereReport`, `WhereView`) are the core's client contract ($lib/presence/where;
 *    the host checks they are equal). Parsing a heartbeat's `where` is `presenceOf(ctx).parseWhere`.
 *  - In the browser, islands read `presence.self`, `presence.company` and `presence.focus` through the
 *    UI kit (`getSelfPresence`, `getCompanyPresence`, `getPresenceFocus`): those stay the core's
 *    client bridges (contracts/host-surface.lock.json `clientBridges`).
 */

/** The things a page can say it has open ($lib/presence/where WHERE_ITEM_KINDS). */
export type WhereItemKind = 'conversation' | 'drive_file' | 'drive_folder'
export type WhereItem = { kind: WhereItemKind; id: string }

/** What one tab reports with each heartbeat (`where` in POST /api/messages/presence). */
export type WhereReport = {
  /** The sidebar entry id, `dashboard` on `/`, null on a page outside both. */
  area: string | null
  /** The page's pathname, without query or hash. */
  path: string
  /** The one thing open on the page, declared by the page; null when nothing is. */
  item: WhereItem | null
}

/** What one viewer is shown about someone's place, filtered for that viewer by the server. */
export type WhereView = {
  area: string | null
  path: string | null
  item: (WhereItem & { title: string }) | null
}

/** The stored "Share where I am" switches (user_preference.share_where). */
export type ShareWhereStore = {
  /** Everyone who switched it off. */
  offIds(): Promise<string[]>
  set(userId: string, on: boolean): Promise<void>
}

export type ModulePresence = {
  /** This process's tracker (fed by heartbeats and Calls' live state); started on first use. */
  tracker(): Promise<PresenceTracker>
  /** The stored "Share where I am" switches. */
  shareWhere(): Promise<ShareWhereStore>
  /** Parses a heartbeat's `where` ($lib/presence/where parseWhereReport); throws with a reason when its shape is wrong. */
  parseWhere(value: unknown): WhereReport
  // ── messages on the SDK (appended): the closure toasts a heartbeat carries ──
  /**
   * The colleagues' task closes since `cursor` for this viewer (plan/phase-projects-gtd.md "Delivery of
   * toasts"; the core's tasks): a heartbeat that carries `closureCursor` gets them back with the next
   * cursor. A cursor that is not null or `{ at, id }` throws an error named CLOSURE_CURSOR_ERROR with
   * the reason (the caller's 400).
   */
  closureToasts(viewerId: string, rawCursor: unknown): Promise<{ closures: ClosureToast[]; cursor: ClosureCursor }>
}

/** The name of the error `closureToasts` throws for a malformed cursor (another bundle's class is never `instanceof`). */
export const CLOSURE_CURSOR_ERROR = 'ClosureCursorError'

/** Where the closure toasts of a tab stand (the last close it was told about). */
export type ClosureCursor = { at: string; id: string }

/** One colleague's close as a heartbeat returns it (the title only for a shared closure). */
export type ClosureToast = {
  id: string
  who: { id: string; name: string; picture: string | null }
  title: string | null
  shared: boolean
}

/** What the host adds to a module's context for this service. */
export type WithPresence = { presence: ModulePresence }

/** The presence service of this module's context; throws when the host injected none. */
export function presenceOf(ctx: OfficialModuleContext): ModulePresence {
  const presence = (ctx as OfficialModuleContext & Partial<WithPresence>).presence
  if (!presence) throw new Error(`module ${ctx.moduleId}: its context has no presence service (the core's module host injects ctx.presence)`)
  return presence
}

// ── The tracker (moved here from src/lib/server/presence/tracker.ts, which re-exports it) ──────

/**
 * Presence (Contribute board 119f59a4, plan/contribute-round-3.md W5): who is
 * online right now, so nobody has to guess when they'll get an answer. Pure
 * and in memory: one tracker per os process, fed by client heartbeats and by
 * the Calls module's live state. Nothing is stored — a restart resets
 * everyone to offline (decision 4). No history is kept beyond each person's
 * latest heartbeat time ("active 2 h ago").
 *
 * Status, strongest first:
 *   in_call  — in the room of a live call (Calls' truth; no heartbeat needed)
 *   dnd      — connected, and they switched "Do not disturb" on themselves
 *   online   — a tab/device sent an active heartbeat within the window
 *   away     — connected, but every tab is hidden or idle
 *   offline  — no heartbeat within the window
 *
 * Where (plan/phase-multiplayer-presence.md): each tab says where it is with
 * every heartbeat; a person is where their most recently active tab is (else
 * their most recent tab), nowhere while offline. Kept in memory like the
 * status. Whether they share it is their stored switch (user_preference.
 * share_where), told to the tracker at start, on every refresh and on every
 * change; until it is first told, nobody shares (fails closed).
 */

/** No heartbeat for this long = offline (hidden tabs are throttled to about one timer a minute). */
export const OFFLINE_AFTER_MS = 90_000

/** A person's tabs/devices remembered at once; the stalest goes first. */
export const MAX_CLIENTS_PER_PERSON = 8

export const HEARTBEAT_STATES = ['active', 'idle', 'gone'] as const
/** What one tab says: in use, hidden/idle, or closing. */
export type HeartbeatState = (typeof HEARTBEAT_STATES)[number]

export const PRESENCE_STATUSES = ['in_call', 'dnd', 'online', 'away', 'offline'] as const
export type PresenceStatus = (typeof PRESENCE_STATUSES)[number]

export type Presence = {
  userId: string
  status: PresenceStatus
  /** Their own toggle; kept while offline so it applies again when they're back. */
  doNotDisturb: boolean
  /** The latest heartbeat this process heard (null: none since it started). */
  lastSeenAt: string | null
  /** Where they are working (unfiltered — Messages filters it per viewer); null while offline. */
  where: WhereReport | null
  /** Their "Share where I am" switch (stored; on by default). */
  shareWhere: boolean
}

type Client = { at: number; active: boolean; where: WhereReport | null }
type Person = { clients: Map<string, Client>; lastSeenAt: number | null; doNotDisturb: boolean }

const whereKey = (w: WhereReport | null) => (w ? JSON.stringify([w.area, w.path, w.item?.kind ?? null, w.item?.id ?? null]) : '')
const keyOf = (p: Pick<Presence, 'status' | 'doNotDisturb' | 'shareWhere' | 'where'>) =>
  `${p.status}|${p.doNotDisturb}|${p.shareWhere}|${whereKey(p.where)}`
/** What subscribers assume of someone they were never told about. */
const OFFLINE_KEY = keyOf({ status: 'offline', doNotDisturb: false, shareWhere: true, where: null })

export class PresenceTracker {
  readonly #people = new Map<string, Person>()
  #inCall = new Set<string>()
  /** What subscribers were last told per person (absent = offline, no DND). */
  readonly #told = new Map<string, string>()
  readonly #listeners = new Set<(changed: Presence[]) => void>()
  /** Who switched "Share where I am" off, as last read from the store; null until first read. */
  #whereOff: Set<string> | null = null
  /** Switches set here since (revision, value): a store read started earlier must not undo them. */
  readonly #whereSet = new Map<string, { on: boolean; revision: number }>()
  #shareWhereRevision = 0

  constructor(private readonly now: () => Date) {}

  /** Bumped by every setShareWhere; pass the value read before a store read to setShareWhereOff. */
  get shareWhereRevision(): number {
    return this.#shareWhereRevision
  }

  heartbeat(userId: string, clientId: string, state: HeartbeatState, where: WhereReport | null): void {
    const at = this.now().getTime()
    const person = this.#person(userId)
    person.lastSeenAt = at
    if (state === 'gone') person.clients.delete(clientId)
    else {
      person.clients.delete(clientId) // re-insert: Map order = heartbeat order
      person.clients.set(clientId, { at, active: state === 'active', where })
      while (person.clients.size > MAX_CLIENTS_PER_PERSON) person.clients.delete(person.clients.keys().next().value!)
    }
    this.#announce([userId])
  }

  setDoNotDisturb(userId: string, on: boolean): Presence {
    this.#person(userId).doNotDisturb = on
    this.#announce([userId])
    return this.get(userId)
  }

  /** The person's own switch (already stored by the caller). */
  setShareWhere(userId: string, on: boolean): Presence {
    this.#whereSet.set(userId, { on, revision: ++this.#shareWhereRevision })
    this.#announce([userId])
    return this.get(userId)
  }

  /**
   * Everyone whose stored switch is off (replaces what it knew; absent =
   * sharing). `readAt`: shareWhereRevision when the store read began — a
   * switch set here after that is newer than the read and stays.
   */
  setShareWhereOff(userIds: Iterable<string>, readAt = this.#shareWhereRevision): void {
    const next = new Set(userIds)
    for (const [id, s] of this.#whereSet) if (s.revision <= readAt) this.#whereSet.delete(id)
    const touched = [...new Set([...(this.#whereOff ?? []), ...next, ...this.#people.keys(), ...this.#told.keys()])]
    this.#whereOff = next
    this.#announce(touched)
  }

  /** Everyone in the room of a live call right now (replaces the previous set). */
  setInCall(userIds: Iterable<string>): void {
    const next = new Set(userIds)
    const touched = [...new Set([...this.#inCall, ...next])]
    this.#inCall = next
    this.#announce(touched)
  }

  get(userId: string): Presence {
    const person = this.#people.get(userId)
    const lastSeenAt = person?.lastSeenAt != null ? new Date(person.lastSeenAt).toISOString() : null
    const doNotDisturb = person?.doNotDisturb ?? false
    const status = this.#status(userId, person, doNotDisturb)
    const where = person ? this.#where(person) : null
    const set = this.#whereSet.get(userId)
    const shareWhere = set ? set.on : this.#whereOff !== null && !this.#whereOff.has(userId)
    return { userId, status, doNotDisturb, lastSeenAt, where, shareWhere }
  }

  list(userIds: readonly string[]): Presence[] {
    return userIds.map((id) => this.get(id))
  }

  /** Re-evaluates everyone it knows (heartbeats run out without an event); tells subscribers what changed. */
  sweep(): void {
    this.#announce([...new Set([...this.#people.keys(), ...this.#inCall, ...this.#told.keys()])])
  }

  /** Called with the people whose status or DND changed; returns unsubscribe. */
  subscribe(fn: (changed: Presence[]) => void): () => void {
    this.#listeners.add(fn)
    return () => this.#listeners.delete(fn)
  }

  #person(userId: string): Person {
    let p = this.#people.get(userId)
    if (!p) {
      p = { clients: new Map(), lastSeenAt: null, doNotDisturb: false }
      this.#people.set(userId, p)
    }
    return p
  }

  #status(userId: string, person: Person | undefined, doNotDisturb: boolean): PresenceStatus {
    if (this.#inCall.has(userId)) return 'in_call'
    if (!person) return 'offline'
    const cutoff = this.now().getTime() - OFFLINE_AFTER_MS
    for (const [id, c] of person.clients) if (c.at <= cutoff) person.clients.delete(id)
    if (person.clients.size === 0) return 'offline'
    if (doNotDisturb) return 'dnd'
    return [...person.clients.values()].some((c) => c.active) ? 'online' : 'away'
  }

  /** The most recently active tab's place, else the most recent tab's (clients are in heartbeat order; #status pruned the stale). */
  #where(person: Person): WhereReport | null {
    const placed = [...person.clients.values()].filter((c) => c.where !== null).reverse()
    return (placed.find((c) => c.active) ?? placed[0])?.where ?? null
  }

  #announce(userIds: readonly string[]): void {
    const changed: Presence[] = []
    for (const id of userIds) {
      const p = this.get(id)
      const key = keyOf(p)
      if ((this.#told.get(id) ?? OFFLINE_KEY) === key) continue
      if (key === OFFLINE_KEY) this.#told.delete(id)
      else this.#told.set(id, key)
      changed.push(p)
    }
    if (changed.length === 0) return
    for (const fn of [...this.#listeners]) {
      try {
        fn(changed)
      } catch (err) {
        console.error('[presence] a subscriber failed', err)
      }
    }
  }
}

// ── messages on the SDK (appended): the where parser, pure ─────────────────────────────────────
// Moved here from src/lib/presence/where.ts (which re-exports it, with the types above): Messages'
// heartbeat rules parse a tab's `where` with it, without a context. `ctx.presence.parseWhere` is the same.

/** The things a page can say it has open. */
export const WHERE_ITEM_KINDS = ['conversation', 'drive_file', 'drive_folder'] as const satisfies readonly WhereItemKind[]

/** The dashboard (`/`) is an area of its own; every other area is a sidebar entry id. */
export const DASHBOARD_AREA = 'dashboard'

const AREA = /^[a-z][a-z0-9_-]{0,63}$/
const ID = /^[A-Za-z0-9_-]{1,128}$/
const MAX_PATH = 512

/** Parses a heartbeat's `where`; throws with a reason when its shape is wrong. */
export function parseWhereReport(value: unknown): WhereReport {
  if (typeof value !== 'object' || value === null) throw new Error('where must be an object')
  const { area, path, item } = value as Record<string, unknown>
  if (area !== null && (typeof area !== 'string' || !AREA.test(area)))
    throw new Error('where.area must be a sidebar entry id or null')
  if (typeof path !== 'string' || !path.startsWith('/') || path.length > MAX_PATH || /[?#]/.test(path))
    throw new Error('where.path must be a pathname (starts with /, no query or hash, ≤ 512 chars)')
  let parsed: WhereItem | null = null
  if (item !== null) {
    if (typeof item !== 'object') throw new Error('where.item must be an object or null')
    const { kind, id } = item as Record<string, unknown>
    if (typeof kind !== 'string' || !(WHERE_ITEM_KINDS as readonly string[]).includes(kind))
      throw new Error(`where.item.kind must be one of ${WHERE_ITEM_KINDS.join(', ')}`)
    if (typeof id !== 'string' || !ID.test(id)) throw new Error('where.item.id must be an id')
    parsed = { kind: kind as WhereItemKind, id }
  }
  return { area: area as string | null, path, item: parsed }
}

export const sameWhere = (a: WhereReport | null, b: WhereReport | null): boolean =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.area === b.area &&
    a.path === b.path &&
    a.item?.kind === b.item?.kind &&
    a.item?.id === b.item?.id)
