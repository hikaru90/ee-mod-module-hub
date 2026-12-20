import type { OfficialModuleContext } from './module'
import { z } from 'zod'

/**
 * The interaction ledger (plan/phase-crm.md §3.1, C0): who talked to whom and when, as the modules
 * that saw it report it — Email's mailboxes, Calendar's meetings, Calls. The ledger is the core's;
 * the CRM (and any module) reads it here.
 *
 *  - **Metadata only.** A report carries participants' addresses, direction, channel, time and the
 *    member on our side — never a subject, body or snippet. The report schema has no field for them.
 *  - **Idempotent.** One row per (reporting module, `sourceId`): reporting again updates it.
 *    `withdraw` removes it (the source was deleted).
 *  - **Each member decides for their own.** A member can keep their mailbox, calendar and calls out
 *    (interactions.set_my_participation): while they do, a report with their `memberUserId` is not
 *    stored (`skipped`), and opting out deletes what was stored. A report without a member (a shared
 *    mailbox) is always stored.
 *  - **Visible to every member.** Who, when, which channel and which member: there is no content to protect.
 *  - A newly stored interaction emits the kernel event `interactions.recorded`
 *    (payload: id, sourceModule, kind, direction, occurredAt, addresses) — not one a backfill reports
 *    (`{ backfill: true }`): history wakes no co-worker.
 *
 * The schema and the address rule are pure and live here (the core re-exports them from
 * $lib/server/interactions/types); the ledger itself is the core's. The host injects
 * `ctx.interactions`; `interactionsOf(ctx)` binds it to the module and fails loud without one.
 * A spec uses `memoryInteractions()` from test-kernel.
 *
 * What Calendar and Calls report: a meeting is `sourceKind: 'meeting'`, `direction: 'meeting'`, its
 * organiser `from` and every guest `guest`, `occurredAt` its start (a future one is the "next meeting"),
 * `exchangeId` the event's UID (each member's copy of one event counts once). A call is
 * `sourceKind: 'call'`, its participants `guest`, `exchangeId` the call id.
 */

export const INTERACTION_KINDS = ['mail', 'meeting', 'call', 'message'] as const
export type InteractionKind = (typeof INTERACTION_KINDS)[number]

/** From our side: they wrote/called us, we wrote them, only colleagues took part, or a meeting. */
export const INTERACTION_DIRECTIONS = ['inbound', 'outbound', 'internal', 'meeting'] as const
export type InteractionDirection = (typeof INTERACTION_DIRECTIONS)[number]

export const INTERACTION_ROLES = ['from', 'to', 'cc', 'guest'] as const
export type InteractionRole = (typeof INTERACTION_ROLES)[number]

export type InteractionParticipant = { address: string; role: InteractionRole }

/** What a module reports about one source item (the module's own id is added by the host). */
export type InteractionReport = {
  sourceKind: InteractionKind
  /** The module's own id of the item (a message row, an event, a call); unique within the module. */
  sourceId: string
  occurredAt: Date
  direction: InteractionDirection
  /** The member on our side (whose mailbox, calendar or call it was); null for a shared mailbox. */
  memberUserId: string | null
  /** Our side's channel: the mailbox's address (a shared one's too), a calendar's address; null when there is none. */
  via: string | null
  /** The same exchange seen from several sides (an RFC Message-ID, an event UID, a call id): totals count it once. */
  exchangeId: string | null
  /** Everyone who took part, our side included. Addresses are normalised (trimmed, lower case) at the door. */
  participants: InteractionParticipant[]
}

/** One stored interaction, as every member may read it. */
export type Interaction = {
  id: string
  sourceModule: string
  sourceKind: InteractionKind
  sourceId: string
  occurredAt: Date
  direction: InteractionDirection
  memberUserId: string | null
  via: string | null
  exchangeId: string | null
  participants: InteractionParticipant[]
}

/** Interactions with any of `addresses`, newest first (a future meeting comes first). */
export type InteractionQuery = {
  addresses: string[]
  kinds?: InteractionKind[]
  /** Only these at or after / before (exclusive) this time. */
  since?: Date
  until?: Date
  /** 1–200, default 50. */
  limit?: number
  /** The `next` of the previous page. */
  cursor?: string | null
}

export type InteractionPage = { items: Interaction[]; next: string | null }

/** Per member on our side: how often they were in touch, and when last (who knows them best). */
export type InteractionMemberCount = { memberUserId: string; count: number; lastAt: Date }

/**
 * One address at a glance, at `now`. Counts are of exchanges (one mail to two colleagues counts once
 * in the totals, once per member in `members`) up to `now`; future meetings only feed `nextMeetingAt`.
 */
export type InteractionSummary = {
  address: string
  lastInteractionAt: Date | null
  nextMeetingAt: Date | null
  last30Days: number
  last90Days: number
  /** All past exchanges, by direction. */
  inbound: number
  outbound: number
  internal: number
  meetings: number
  /** Most first. Shared-mailbox interactions (no member) are in the totals only. */
  members: InteractionMemberCount[]
}

export type InteractionReportResult = { stored: number; skipped: number }

/**
 * Appended (CRM, coreApi 1.6.0): one aggregate asked of `summaryOf` — the caller's own `key` (e.g. a
 * record id) and what it covers: email `addresses` and/or web `domains` (each a domain, host, URL or
 * address → its registrable domain: every address at it or at a subdomain of it; a free-mail domain
 * is refused, it never identifies an organisation). At least one address or domain per key.
 */
export type InteractionSummaryKey = { key: string; addresses?: string[]; domains?: string[] }

/**
 * One key at a glance (`summaryOf`): InteractionSummary's shape with the caller's `key` instead of an
 * address. An exchange that reaches several of the key's addresses (or domains) counts once, in the
 * totals and per member.
 */
export type InteractionKeySummary = Omit<InteractionSummary, 'address'> & { key: string }

/** Keys per `summaryOf` call (a CRM page of records), and addresses + domains across them. */
export const INTERACTION_SUMMARY_MAX_KEYS = 200
export const INTERACTION_SUMMARY_MAX_TERMS = 2000

/** `backfill`: these already happened (a module's backfill): stored without `interactions.recorded`. */
export type InteractionReportOptions = { backfill?: boolean }

/** A module's backfill: reports what it already holds, idempotently; `memberUserId` set = only that member's own sources. */
export type InteractionsBackfill = (scope: { memberUserId: string | null }) => Promise<Record<string, number>>

// ── the report schema at the ledger's door ────────────────────────────────────────────────────────

/** Trimmed and lower case; null when it is not an address (no single "@" with text on both sides). */
export function normalizeInteractionAddress(raw: string): string | null {
  const a = raw.trim().toLowerCase()
  if (a.length === 0 || a.length > 320) return null
  const at = a.indexOf('@')
  if (at <= 0 || at !== a.lastIndexOf('@') || at === a.length - 1) return null
  if (/\s/.test(a)) return null
  return a
}

const address = z.string().transform((raw, c) => {
  const a = normalizeInteractionAddress(raw)
  if (a === null) {
    c.addIssue({ code: 'custom', message: 'not an email address' })
    return z.NEVER
  }
  return a
})

export const interactionReportSchema = z
  .object({
    sourceKind: z.enum(INTERACTION_KINDS),
    sourceId: z.string().min(1).max(500),
    occurredAt: z.date(),
    direction: z.enum(INTERACTION_DIRECTIONS),
    memberUserId: z.string().min(1).nullable(),
    via: address.nullable(),
    exchangeId: z.string().min(1).max(998).nullable(),
    participants: z.array(z.object({ address, role: z.enum(INTERACTION_ROLES) }).strict()).min(1).max(500),
  })
  .strict()
  .refine((r) => (r.direction === 'meeting') === (r.sourceKind === 'meeting'), {
    message: 'a meeting is reported with direction "meeting", and only a meeting',
  })

/** Validates a report at the door and normalises its addresses (one entry per address and role); throws on a wrong shape. */
export function parseInteractionReport(report: unknown): InteractionReport {
  const r = interactionReportSchema.parse(report)
  const seen = new Set<string>()
  const participants: InteractionParticipant[] = []
  for (const p of r.participants) {
    const key = `${p.role} ${p.address}`
    if (seen.has(key)) continue
    seen.add(key)
    participants.push(p)
  }
  return { ...r, participants }
}

// ── the service ───────────────────────────────────────────────────────────────────────────────────

/** What the host gives (module-scoped calls take the module id). */
export type HostInteractions = {
  /** Validates and stores (upserts) reports of `moduleId`; a malformed report throws before anything is stored. */
  report(moduleId: string, reports: InteractionReport | readonly InteractionReport[], options?: InteractionReportOptions): Promise<InteractionReportResult>
  /** Removes `moduleId`'s interactions of these source ids (the source is gone). */
  withdraw(moduleId: string, sourceIds: string | readonly string[]): Promise<{ removed: number }>
  /** Provides the module's backfill (interactions.backfill runs it); returns the undo for `stop()`. */
  provideBackfill(moduleId: string, backfill: InteractionsBackfill): () => void
  list(query: InteractionQuery): Promise<InteractionPage>
  summary(addresses: string[], now?: Date): Promise<InteractionSummary[]>
  /** Whether a member keeps their own sources out of the ledger (a module may skip work for them). */
  isOptedOut(memberUserId: string): Promise<boolean>
  /** Appended (CRM, coreApi 1.6.0): one aggregate per key, in the keys' order (InteractionSummaryKey). */
  summaryOf(keys: InteractionSummaryKey[], now?: Date): Promise<InteractionKeySummary[]>
}

/** The ledger as one module sees it. */
export type ModuleInteractions = {
  report(reports: InteractionReport | readonly InteractionReport[], options?: InteractionReportOptions): Promise<InteractionReportResult>
  withdraw(sourceIds: string | readonly string[]): Promise<{ removed: number }>
  provideBackfill(backfill: InteractionsBackfill): () => void
  list(query: InteractionQuery): Promise<InteractionPage>
  summary(addresses: string[], now?: Date): Promise<InteractionSummary[]>
  isOptedOut(memberUserId: string): Promise<boolean>
  /**
   * Appended (CRM, coreApi 1.6.0): one aggregate per key — a record's addresses and/or domains — in
   * the keys' order; each exchange counted once per key. Like `summary`, totals name no one and
   * `members` are member ids: mask them with `privacyOf(ctx)` before showing names.
   */
  summaryOf(keys: InteractionSummaryKey[], now?: Date): Promise<InteractionKeySummary[]>
}

/** What the host adds to a module's context for this service. */
export type WithInteractions = { interactions: HostInteractions }

/** The interaction ledger of this module's context; throws when the host injected none. */
export function interactionsOf(ctx: OfficialModuleContext): ModuleInteractions {
  const s = (ctx as OfficialModuleContext & Partial<WithInteractions>).interactions
  if (!s) throw new Error(`module ${ctx.moduleId}: its context has no interaction ledger (the core's module host injects ctx.interactions)`)
  return {
    report: (reports, options) => s.report(ctx.moduleId, reports, options),
    withdraw: (sourceIds) => s.withdraw(ctx.moduleId, sourceIds),
    provideBackfill: (backfill) => s.provideBackfill(ctx.moduleId, backfill),
    list: (query) => s.list(query),
    summary: (addresses, now) => s.summary(addresses, now),
    isOptedOut: (memberUserId) => s.isOptedOut(memberUserId),
    summaryOf: (keys, now) => s.summaryOf(keys, now),
  }
}
