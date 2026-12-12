import type { OfficialModuleContext } from './module'

/**
 * Decision kinds of an official module (plan/phase-company-brain.md §5; AGENTS.md "decision shape
 * picks the engine"): a closed-set question is a Jev question. The module declares its kind as a
 * plain spec next to its code; the core's catalog (modules/decision-kinds.ts) makes it a kind with
 * `defineDecisionKind` (which validates it at load) — the composition root, so a module never
 * imports the core. At run time the module asks through `decisionsOf(ctx).decide`, which the core's
 * module host injects as `ctx.decisions` (src/lib/module-host/official-sdk.ts officialDecisions).
 */

export type DecisionKindSpec<I, C extends string> = {
  /** `<module>.<name>`. */
  id: string
  /** The owning module (its id prefixes the kind id). */
  module: string
  title: string
  /** The question Jev is asked about the state. */
  instructions: string
  /** The closed set (at least two). */
  choices: readonly C[]
  /** The criterion for each choice: exactly the choices, none empty. */
  criteria: Record<C, string>
  /** `shadow` or `enforced`; changes only by a commit. */
  status: 'shadow' | 'enforced'
  /** Below this confidence an enforced decision asks a person (0 = never; above 0 is not offered to modules yet). */
  lowConfidence: 0
  /** What Jev reads. Sent to the model, never logged. */
  state: (input: I) => string
  /** What the decision log keeps of the input. Explicit per kind: there is no default. */
  logInput: (input: I) => Record<string, unknown>
}

/** A decision's outcome as a module sees it: decided with a choice of the set, or not (pending / observed). */
export type ModuleDecisionResult<C extends string> = { outcome: 'decided'; choice: C } | { outcome: 'pending' | 'observed' }

export type ModuleDecisions = {
  /**
   * One Jev decision of a declared kind with no current judge (`judge: { none: true }`), its cost on
   * `requestedBy`. Throws when the core's catalog has no such kind of this module.
   */
  decide<I, C extends string>(kind: DecisionKindSpec<I, C>, input: I, opts: { requestedBy: string }): Promise<ModuleDecisionResult<C>>
  /**
   * Appended (calendar on the SDK): one decision about a person (`subjectUserId`), with Jev's
   * distribution over the choices (null when the answer came from a person or an earlier question).
   */
  pick<I, C extends string>(kind: DecisionKindSpecFull<I, C>, input: I, opts: DecisionAbout): Promise<ModuleDecisionPick<C>>
  /**
   * Appended (calendar on the SDK): many inputs of a batch kind (`batch` declared) about one state in one
   * Jev call, one result per input in order, each logged as its own decision.
   */
  pickMany<I, C extends string>(kind: DecisionKindSpecFull<I, C>, inputs: readonly I[], opts: DecisionAbout): Promise<ModuleDecisionPick<C>[]>
  /** Appended (website on the SDK): with the module's current judge beside Jev (read with `judgedDecisionsOf(ctx)`). */
  decideJudged?: JudgedDecide
  /**
   * Appended (co-workers on the SDK): `pickMany` where each input is about its own person (one Jev call,
   * one decision row per item, subject = that person), answering each row's id and whether Jev answered.
   */
  pickEach<I, C extends string>(kind: DecisionKindSpecFull<I, C>, items: readonly DecisionItemAbout<I>[], opts: { requestedBy: string }): Promise<ModuleDecisionLogged<C>[]>
}

/** What the host adds to a module's context for this service. */
export type WithDecisions = { decisions: ModuleDecisions }

/** The decision service of this module's context; throws when the host injected none. */
export function decisionsOf(ctx: OfficialModuleContext): ModuleDecisions {
  const decisions = (ctx as OfficialModuleContext & Partial<WithDecisions>).decisions
  if (!decisions) throw new Error(`module ${ctx.moduleId}: its context has no decision service (the core's module host injects ctx.decisions)`)
  return decisions
}

// ── Appended (calendar on the SDK): batches, the task a kind is billed under, Jev's distribution ──

/**
 * A kind spec with the optional parts a module may declare beyond DecisionKindSpec: `task`, the
 * AI-usage task its Jev calls are counted under (an id of the core's task list, src/lib/ai-usage/tasks.ts;
 * the core's catalog checks it when it makes the kind), and `batch`, a shared state plus a per-input
 * question, so `pickMany` asks many inputs about one state in one call.
 */
export type DecisionKindSpecFull<I, C extends string> = DecisionKindSpec<I, C> & {
  task?: string
  batch?: { state: (input: I) => string; question: (input: I) => string }
}

/** Who asks (billed) and whom the decision is about. */
export type DecisionAbout = { requestedBy: string; subjectUserId: string }

/**
 * A decision with Jev's distribution over the choices and its confidence (both null when no Jev answer
 * stands behind it; `confidence` appended with brand on the SDK).
 */
export type ModuleDecisionPick<C extends string> =
  | { outcome: 'decided'; choice: C; distribution: Record<string, number> | null; confidence: number | null }
  | { outcome: 'pending' | 'observed' }
// ── appended (website on the SDK): a kind whose current judge is the module's own ─────────────

/**
 * The decision with the module's current judge (`current()`, e.g. the chat model's JSON verdict): in
 * shadow the judge's answer is used and Jev's is logged next to it; once enforced, Jev's choice is
 * used. `source` says whose answer `choice` is.
 */
export type JudgedDecisionResult<C extends string> =
  | { outcome: 'decided'; choice: C; source: 'jev' | 'current_judge' | 'human' }
  | { outcome: 'pending' | 'observed' }

export type JudgedDecide = <I, C extends string>(
  kind: DecisionKindSpec<I, C>,
  input: I,
  opts: { requestedBy: string; judge: { current: () => Promise<C> } },
) => Promise<JudgedDecisionResult<C>>

/** The judged decide of this module's context; throws when the host injected none. */
export function judgedDecisionsOf(ctx: OfficialModuleContext): JudgedDecide {
  const judged = decisionsOf(ctx).decideJudged
  if (!judged) throw new Error(`module ${ctx.moduleId}: its decision service has no judged decide (the core's module host injects ctx.decisions.decideJudged)`)
  return judged
}

// ── Appended (co-workers on the SDK): a batch whose items are each about their own person ──────────

/** One input of a batch and the person (or co-worker) its decision is about. */
export type DecisionItemAbout<I> = { input: I; subjectUserId: string }

/** A pick with its decision log row, and whether Jev answered (false: Jev gave no answer; the log says why). */
export type ModuleDecisionLogged<C extends string> = ModuleDecisionPick<C> & { decisionId: string; jevAnswered: boolean }

// ── drive on the SDK (appended): labelling a logged decision ─────────────────────────────────
// (A batch with each result's decision id is `pickEach`, co-workers'.)
export type ModuleDecisionLabels = {
  /**
   * Labels a logged decision with the right answer, as the person `userId` (the core's
   * decisions port: a choice of the kind's set, a later label replaces an earlier one).
   */
  label(userId: string, decisionId: string, choice: string): Promise<void>
}

/** What the host adds to a module's context for decision labels. */
export type WithDecisionLabels = { decisionLabels: ModuleDecisionLabels }

/** The decision labels of this module's context; throws when the host injected none. */
export function decisionLabelsOf(ctx: import('./module').OfficialModuleContext): ModuleDecisionLabels {
  const labels = (ctx as import('./module').OfficialModuleContext & Partial<WithDecisionLabels>).decisionLabels
  if (!labels) throw new Error(`module ${ctx.moduleId}: its context has no decision labels (the core's module host injects ctx.decisionLabels)`)
  return labels
}
