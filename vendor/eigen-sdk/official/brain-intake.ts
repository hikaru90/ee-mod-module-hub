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
}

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
      .object({ projectId: z.string().min(1).optional(), userIds: z.array(userId).optional(), wikiSlug: z.string().min(1).max(200).optional() })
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
