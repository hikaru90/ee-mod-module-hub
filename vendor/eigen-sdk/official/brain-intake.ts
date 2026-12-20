import type { OfficialModuleContext } from './module'

/**
 * The company brain's intake for official modules (plan/phase-brain-wiki.md W1): a module reports
 * what it shares to the brain by reconciling one kind at a time, and provides a backfill the admin
 * can run (brain.intake_backfill).
 *
 *  - The item shapes are the core's ($lib/server/brain/intake/types; the host checks they are equal).
 *  - Planning a reconcile (`planReconcile`, `canonicalAudience`) is pure and lives here
 *    (src/lib/server/brain/intake/reconcile.ts re-exports it); sending the reports is the core's:
 *    `brainIntakeOf(ctx).reconcile`.
 *  - A spec uses `memoryBrainIntake()` from test-kernel (the same planner, applied in memory).
 *
 * The host injects `ctx.brainIntake`; `brainIntakeOf(ctx)` binds it to the module and fails loud
 * without one.
 */

export type BrainAudience = { kind: 'company' } | { kind: 'members'; userIds: string[] } | { kind: 'owner' }

/** Structured hints from the module about what the item is about (never parsed from its text). */
export type BrainEntityHints = {
  projectId?: string
  userIds?: string[]
  wikiSlug?: string
  /**
   * People the item involves by email address, from the module's structured fields (a mail's From/To/Cc,
   * a meeting's guests) — never parsed from its text. `name` is the display name that came with the
   * address, if any. The graph keys the person by the address (CRM groundwork, plan/phase-crm.md C0).
   */
  addresses?: BrainAddressHint[]
}

/** One structured address an item involves (BrainEntityHints.addresses). */
export type BrainAddressHint = { address: string; name?: string }

export type BrainItem = {
  sourceModule: string
  sourceKind: string
  sourceId: string
  /** Monotonic per source item: same = no-op, lower = ignored. */
  version: number
  ownerUserId: string | null
  audience: BrainAudience
  title: string
  text: string
  occurredAt: Date
  /** Where a citation points: an app path or a URL. */
  ref: string
  entityHints?: BrainEntityHints
}

export type BrainItemKey = Pick<BrainItem, 'sourceModule' | 'sourceKind' | 'sourceId'>

export type BrainItemReport = { op: 'upsert'; item: BrainItem } | { op: 'delete'; key: BrainItemKey; version: number }

/** What the intake holds of one source item. */
export type BrainSourceState = { version: number; deleted: boolean; audience: BrainAudience; ownerUserId: string | null }

export type DesiredSource = {
  sourceId: string
  /** When its content last changed (ms), e.g. updated_at or edited_at. */
  contentVersion: number
  audience: BrainAudience
  ownerUserId: string | null
}

export type ReconcilePlan = {
  upserts: Array<{ source: DesiredSource; version: number }>
  deletes: Array<{ sourceId: string; version: number }>
}

/** An audience in one canonical form (members sorted and unique), for comparing. */
export function canonicalAudience(a: BrainAudience): BrainAudience {
  return a.kind === 'members' ? { kind: 'members', userIds: [...new Set(a.userIds)].sort() } : { kind: a.kind }
}

const sameAudience = (a: BrainAudience, b: BrainAudience) =>
  JSON.stringify(canonicalAudience(a)) === JSON.stringify(canonicalAudience(b))

/**
 * What to report: new or revived → upsert; content changed → upsert at the content version; only the
 * audience or owner changed → upsert at stored + 1; gone → delete at stored + 1 (versions stay monotonic).
 */
export function planReconcile(stored: ReadonlyMap<string, BrainSourceState>, desired: readonly DesiredSource[]): ReconcilePlan {
  const plan: ReconcilePlan = { upserts: [], deletes: [] }
  const wanted = new Set<string>()
  for (const source of desired) {
    wanted.add(source.sourceId)
    const held = stored.get(source.sourceId)
    if (!held) plan.upserts.push({ source, version: source.contentVersion })
    else if (held.deleted) plan.upserts.push({ source, version: Math.max(source.contentVersion, held.version + 1) })
    else if (source.contentVersion > held.version) plan.upserts.push({ source, version: source.contentVersion })
    else if (!sameAudience(held.audience, source.audience) || held.ownerUserId !== source.ownerUserId)
      plan.upserts.push({ source, version: held.version + 1 })
  }
  for (const [sourceId, held] of stored) {
    if (!held.deleted && !wanted.has(sourceId)) plan.deletes.push({ sourceId, version: held.version + 1 })
  }
  return plan
}

/** One kind's reconcile, as a module asks for it (the core's ReconcileDeps without its database handle). */
export type BrainReconcileDeps = {
  sourceModule: string
  sourceKind: string
  desired: readonly DesiredSource[]
  /** The full item for a planned upsert at `version`; null = it cannot be read after all. */
  build: (source: DesiredSource, version: number) => Promise<BrainItem | null>
  /** Called once with every planned upsert before any build. */
  prepare?: (sources: DesiredSource[]) => Promise<void>
  /** Reports per call into the intake. */
  batch?: number
}

export type ReconcileResult = { upserts: number; deletes: number; unreadable: number }

/** A module's brain backfill: counts of what it reported, by kind. */
export type BrainBackfill = () => Promise<Record<string, number>>

/** What the host gives (module-scoped calls take the module id). */
export type HostBrainIntake = {
  /** Provides the module's backfill (brain.intake_backfill runs it); returns the undo. */
  provideBackfill(moduleId: string, backfill: BrainBackfill): () => void
  /** Plans and sends one kind's reports to the live intake (admin pool); returns how many of each it sent. */
  reconcile(deps: BrainReconcileDeps): Promise<ReconcileResult>
  /** Validates a report as the intake would ($lib/server/brain/intake/types parseBrainItemReport); throws on a wrong shape. */
  parseReport(report: unknown): BrainItemReport
  /** Appended (website on the SDK): sends reports to the live intake (validated there; a malformed report throws). */
  report(moduleId: string, reports: BrainItemReport | readonly BrainItemReport[]): Promise<unknown>
  /** Appended (website on the SDK): the items of this module and kind the brain holds now, id → version. */
  liveVersions(moduleId: string, sourceKind: string): Promise<Map<string, number>>
}

/** The intake as one module sees it. */
export type ModuleBrainIntake = {
  provideBackfill(backfill: BrainBackfill): () => void
  reconcile(deps: BrainReconcileDeps): Promise<ReconcileResult>
  parseReport(report: unknown): BrainItemReport
  report(reports: BrainItemReport | readonly BrainItemReport[]): Promise<unknown>
  liveVersions(sourceKind: string): Promise<Map<string, number>>
}

/** What the host adds to a module's context for this service. */
export type WithBrainIntake = { brainIntake: HostBrainIntake }

/** The brain intake of this module's context; throws when the host injected none. */
export function brainIntakeOf(ctx: OfficialModuleContext): ModuleBrainIntake {
  const intake = (ctx as OfficialModuleContext & Partial<WithBrainIntake>).brainIntake
  if (!intake) throw new Error(`module ${ctx.moduleId}: its context has no brain intake (the core's module host injects ctx.brainIntake)`)
  return {
    provideBackfill: (backfill) => intake.provideBackfill(ctx.moduleId, backfill),
    reconcile: (deps) => intake.reconcile(deps),
    parseReport: (report) => intake.parseReport(report),
    report: (reports) => intake.report(ctx.moduleId, reports),
    liveVersions: (sourceKind) => intake.liveVersions(ctx.moduleId, sourceKind),
  }
}

// ── messages on the SDK (appended): the report schema at the intake's door ─────────────────────
// Moved here from src/lib/server/brain/intake/types.ts (which re-exports it): the core validates every
// report with it, and a reporter's spec checks its items against the same rule.
import { z } from 'zod'

const userId = z.string().min(1)
const version = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER)
const keyFields = {
  sourceModule: z.string().regex(/^[a-z][a-z0-9-]*$/),
  sourceKind: z.string().regex(/^[a-z][a-z0-9_]*$/),
  sourceId: z.string().min(1),
}

/** A structured address hint: the address must be one (normalizeEmailAddress), the name is free text. */
const addressHintSchema = z
  .object({
    // 320 = EMAIL_ADDRESS_MAX_LENGTH (declared further down; this schema is built at load time).
    address: z.string().min(3).max(320).refine(isEmailAddress, { message: 'not an email address' }),
    name: z.string().trim().min(1).max(200).optional(),
  })
  .strict()

export const brainAudienceSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('company') }).strict(),
  z.object({ kind: z.literal('members'), userIds: z.array(userId).min(1) }).strict(),
  z.object({ kind: z.literal('owner') }).strict(),
])

export const brainItemSchema = z
  .object({
    ...keyFields,
    version,
    ownerUserId: userId.nullable(),
    audience: brainAudienceSchema,
    title: z.string(),
    text: z.string(),
    occurredAt: z.date(),
    ref: z.string().min(1),
    entityHints: z
      .object({
        projectId: z.string().min(1).optional(),
        userIds: z.array(userId).optional(),
        wikiSlug: z.string().min(1).max(200).optional(),
        addresses: z.array(addressHintSchema).max(200).optional(),
      })
      .strict()
      .optional(),
  })
  .strict()
  .refine((item) => item.audience.kind !== 'owner' || item.ownerUserId !== null, {
    message: 'an owner-only item needs an ownerUserId',
  })

export const brainItemReportSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('upsert'), item: brainItemSchema }).strict(),
  z.object({ op: z.literal('delete'), key: z.object(keyFields).strict(), version }).strict(),
])

/** Validates a report at the door (fails loud on a malformed one; nothing is stored). */
export function parseBrainItemReport(report: unknown): BrainItemReport {
  return brainItemReportSchema.parse(report) as BrainItemReport
}

// ── calls on the SDK (appended): a person's own Memory answer (the assistant's question path) ──────
/**
 * `memoryAnswer(personId, question)`: the asker's own knowledge for a question, as text — the
 * assistant's Memory question path (composeAnswer), which says "not in memory" rather than guess.
 * It reads what the current row-level scope may read: run it inside `ctx.people.asPerson(personId, …)`.
 */
export type ModuleBrainAnswers = {
  memoryAnswer(personId: string, question: string): Promise<string>
}

/** What the host adds to a module's context for this service. */
export type WithBrainAnswers = { brainAnswers: ModuleBrainAnswers }

/** The Memory answer service of this module's context; throws when the host injected none. */
export function brainAnswersOf(ctx: OfficialModuleContext): ModuleBrainAnswers {
  const s = (ctx as OfficialModuleContext & Partial<WithBrainAnswers>).brainAnswers
  if (!s) throw new Error(`module ${ctx.moduleId}: its context has no Memory answers (the core's module host injects ctx.brainAnswers)`)
  return s
}

// ── CRM groundwork (appended): entity identifiers ────────────────────────────────────────────────
/**
 * Company-brain entities keyed by structure, not by name (plan/phase-crm.md C0): an `organisation`
 * by its web domain, a `person` by an email address. One identifier belongs to one live entity; a
 * merge carries it to the survivor. The rules here are structural only (case, width, a fixed list of
 * free-mail domains as data) — whether an address is a real relationship stays a Jev question.
 *
 * The domain rule needs the public suffix list, so it lives in the `hostname` entry
 * (`normalizeDomain`, `organisationDomainOf`); the barrel keeps what needs no npm package.
 */
export const BRAIN_IDENTIFIER_KINDS = ['domain', 'email'] as const
export type BrainIdentifierKind = (typeof BRAIN_IDENTIFIER_KINDS)[number]

/** The entity kind each identifier kind keys: a domain an organisation, an address a person. */
export const BRAIN_IDENTIFIER_ENTITY_KIND = { domain: 'organisation', email: 'person' } as const satisfies Record<BrainIdentifierKind, string>

export function isBrainIdentifierKind(value: string): value is BrainIdentifierKind {
  return (BRAIN_IDENTIFIER_KINDS as readonly string[]).includes(value)
}

/** RFC 5321's path limit. */
export const EMAIL_ADDRESS_MAX_LENGTH = 320

// Structure only: one `@`, a non-empty local part without spaces, a dotted host of letters, digits and hyphens.
const EMAIL_SHAPE = /^[^\s@]+@([\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}][\p{L}\p{N}-]*[\p{L}\p{N}]$/u

/**
 * The lookup form of an email address: NFKC, trimmed, lower case (local part included: no mail
 * system this company uses distinguishes case). Provider-specific spellings (dots, `+tags`) are kept
 * as written — two spellings are two addresses. Throws on something that is not an address.
 */
export function normalizeEmailAddress(input: string): string {
  const address = input.normalize('NFKC').trim().toLowerCase()
  if (address.length > EMAIL_ADDRESS_MAX_LENGTH || !EMAIL_SHAPE.test(address))
    throw new Error(`"${input}" is not an email address.`)
  return address
}

export function isEmailAddress(input: string): boolean {
  try {
    normalizeEmailAddress(input)
    return true
  } catch {
    return false
  }
}

/** The host part of a normalised address (after the last `@`). */
export function addressHost(address: string): string {
  const a = normalizeEmailAddress(address)
  return a.slice(a.lastIndexOf('@') + 1)
}

/**
 * Consumer / free-mail domains (registrable domains): an address there says nothing about the
 * organisation a person works for, so its domain never becomes an organisation's. Data, not a
 * heuristic: extend the list, never guess.
 */
export const FREE_MAIL_DOMAINS: ReadonlySet<string> = new Set([
  'gmail.com', 'googlemail.com',
  'live.com', 'live.de', 'live.at', 'live.co.uk', 'live.fr', 'live.nl', 'msn.com', 'passport.com',
  'icloud.com', 'me.com', 'mac.com',
  'ymail.com', 'rocketmail.com',
  'aol.com', 'aol.de', 'aim.com',
  'web.de', 't-online.de', 'freenet.de', 'arcor.de', 'online.de', 'email.de', 'gmx.de', 'gmx.net', 'gmx.at', 'gmx.ch',
  'posteo.de', 'posteo.net', 'mailbox.org', 'mail.de',
  'proton.me', 'protonmail.com', 'protonmail.ch', 'pm.me',
  'tutanota.com', 'tutanota.de', 'tutamail.com', 'tuta.io', 'tuta.com',
  'fastmail.com', 'fastmail.fm', 'hey.com', 'hushmail.com', 'mail.com', 'email.com', 'zohomail.com',
  'yandex.com', 'yandex.ru', 'mail.ru', 'bk.ru', 'inbox.ru', 'list.ru',
  'qq.com', '163.com', '126.com', 'yeah.net', 'sina.com', 'naver.com', 'daum.net', 'hanmail.net',
  'orange.fr', 'wanadoo.fr', 'free.fr', 'laposte.net', 'sfr.fr', 'libero.it', 'virgilio.it', 'tiscali.it', 'alice.it',
  'bluewin.ch', 'seznam.cz', 'wp.pl', 'o2.pl', 'interia.pl', 'onet.pl',
  'btinternet.com', 'sky.com', 'virginmedia.com', 'comcast.net', 'verizon.net', 'att.net', 'sbcglobal.net', 'cox.net', 'charter.net',
])

/** Free-mail brands under any public suffix (yahoo.de, hotmail.co.uk, outlook.fr, gmx.com …): the registrable domain's first label. */
export const FREE_MAIL_BRANDS: ReadonlySet<string> = new Set(['yahoo', 'hotmail', 'outlook', 'gmx'])

/** True for a free-mail registrable domain (the list above, or a listed brand's first label). */
export function isFreeMailDomain(registrableDomain: string): boolean {
  const d = registrableDomain.normalize('NFKC').trim().toLowerCase().replace(/\.$/, '')
  return FREE_MAIL_DOMAINS.has(d) || FREE_MAIL_BRANDS.has(d.split('.')[0] ?? '')
}

/** One identifier as the brain holds it. `source`: `member` (a member's own address), `intake` (a structured address hint), `person` (added by someone, `addedBy`), `module:<id>`. */
export type BrainEntityIdentifier = {
  kind: BrainIdentifierKind
  value: string
  source: string
  addedBy: string | null
  createdAt: string
}

/** A company-brain entity as a module reads it: visible to every member; `mentions` counts only what the reader may read. */
export type BrainEntityRef = {
  id: string
  kind: string
  label: string
  memberUserId: string | null
  mentions: number
  identifiers: BrainEntityIdentifier[]
}

/** What the host gives (module-scoped calls take the module id). */
export type HostBrainEntities = {
  /** The live entity this identifier keys, read as `readerId` (a member), or null. Throws on a malformed identifier. */
  entityByIdentifier(readerId: string, kind: BrainIdentifierKind, value: string): Promise<BrainEntityRef | null>
  /**
   * Keys `entityId` by the identifier (normalised; a domain to its registrable domain). Idempotent for
   * the entity that holds it already; throws when another entity holds it, when the entity's kind does
   * not take this identifier kind, when the entity was merged away, or for a free-mail domain.
   */
  attachIdentifier(moduleId: string, entityId: string, kind: BrainIdentifierKind, value: string, opts: { by: string | null }): Promise<BrainEntityIdentifier>
  /** Appended (CRM, coreApi 1.6.0): finds the entity the identifiers key, or creates it keyed by them (BrainEntityEnsure). */
  ensure(moduleId: string, input: BrainEntityEnsure, opts: { by: string | null }): Promise<BrainEnsuredEntity>
}

/** The brain's entity identifiers as one module sees them. */
export type ModuleBrainEntities = {
  entityByIdentifier(readerId: string, kind: BrainIdentifierKind, value: string): Promise<BrainEntityRef | null>
  /** `by`: the person on whose word it is attached, or null for the module's own (system) attach. */
  attachIdentifier(entityId: string, kind: BrainIdentifierKind, value: string, opts: { by: string | null }): Promise<BrainEntityIdentifier>
  /**
   * Appended (CRM, coreApi 1.6.0): the entity these identifiers key — found, or created keyed by all of
   * them (the identifiers no entity holds yet are attached as `module:<id>`, `addedBy` = `by`).
   * Idempotent, also under concurrency. Throws BrainEntityConflictError when the identifiers key two or
   * more different entities (nothing changes; the brain's dedupe or an admin's merge decides).
   */
  ensure(input: BrainEntityEnsure, opts: { by: string | null }): Promise<BrainEnsuredEntity>
}

/** What the host adds to a module's context for this service. */
export type WithBrainEntities = { brainEntities: HostBrainEntities }

/** The brain's entity identifiers of this module's context; throws when the host injected none. */
export function brainEntitiesOf(ctx: OfficialModuleContext): ModuleBrainEntities {
  const s = (ctx as OfficialModuleContext & Partial<WithBrainEntities>).brainEntities
  if (!s) throw new Error(`module ${ctx.moduleId}: its context has no brain entities (the core's module host injects ctx.brainEntities)`)
  return {
    entityByIdentifier: (readerId, kind, value) => s.entityByIdentifier(readerId, kind, value),
    attachIdentifier: (entityId, kind, value, opts) => s.attachIdentifier(ctx.moduleId, entityId, kind, value, opts),
    ensure: (input, opts) => s.ensure(ctx.moduleId, input, opts),
  }
}

// ── CRM (appended, coreApi 1.6.0): creating an entity by its identifiers ─────────────────────────
/** The entity kinds a module may ensure: the ones a CRM record is (a person, a company, a deal). */
export const BRAIN_ENSURABLE_KINDS = ['person', 'organisation', 'deal'] as const
export type BrainEnsurableKind = (typeof BRAIN_ENSURABLE_KINDS)[number]

/** At most this many identifiers per ensure (a record's addresses or domains). */
export const BRAIN_ENSURE_MAX_IDENTIFIERS = 50
/** A label's and a ref's longest form. */
export const BRAIN_ENSURE_TEXT_MAX = 200

/**
 * What `ensure` is asked for.
 *  - `person`: one or more email addresses (`kind: 'email'`); an address that is a member's sign-in
 *    address is that member's person entity.
 *  - `organisation`: one or more domains (`kind: 'domain'`: a domain, host, URL or address → its
 *    registrable domain; a free-mail domain is refused).
 *  - `deal`: no identifier keys a deal — `identifiers` is empty and `ref` (the module's own id of it,
 *    e.g. the CRM record id) keys it as `module:<moduleId>:<ref>`.
 * `label` names a new entity (and becomes its alias, so a mention by that name finds it); an entity
 * that exists keeps its own label.
 */
export type BrainEntityEnsure = {
  kind: BrainEnsurableKind
  identifiers: Array<{ kind: BrainIdentifierKind; value: string }>
  label: string
  /** `deal` only (required there, refused elsewhere). */
  ref?: string
}

/** The entity `ensure` found or created, with every identifier it holds now. */
export type BrainEnsuredEntity = {
  id: string
  kind: BrainEnsurableKind
  label: string
  memberUserId: string | null
  identifiers: BrainEntityIdentifier[]
}

/** One identifier of an ensure and the entity holding it. */
export type BrainEntityConflictHolder = { kind: BrainIdentifierKind; value: string; entityId: string; label: string }

export const BRAIN_ENTITY_CONFLICT_ERROR_NAME = 'BrainEntityConflictError'

/**
 * `ensure` refused: its identifiers key two or more different entities (`holders`: each held
 * identifier and its entity). Nothing was changed. The module's bundle and the core each carry this
 * class, so it is recognised by name ({@link isBrainEntityConflict}), never by `instanceof`.
 */
export class BrainEntityConflictError extends Error {
  readonly code = 'identifier_conflict' as const
  constructor(readonly holders: BrainEntityConflictHolder[]) {
    const ids = [...new Set(holders.map((h) => h.entityId))]
    super(
      `These identifiers key ${ids.length} different brain entities: ${holders.map((h) => `${h.value} → "${h.label}" (${h.entityId})`).join('; ')}. If they are one, merge them (brain.entity_merge).`,
    )
    this.name = BRAIN_ENTITY_CONFLICT_ERROR_NAME
  }
}

/** An ensure conflict from either copy of the class (the module's bundle or the core's). */
export function isBrainEntityConflict(err: unknown): err is BrainEntityConflictError {
  return err instanceof Error && err.name === BRAIN_ENTITY_CONFLICT_ERROR_NAME && Array.isArray((err as { holders?: unknown }).holders)
}
