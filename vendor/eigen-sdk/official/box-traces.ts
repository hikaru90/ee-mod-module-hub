import type { OfficialModuleContext } from './module'
import type { TraceVocabulary } from './trace-wire'

/**
 * The box side of traces (plan/phase-module-repos.md wave 4a): what the traces module needs from the
 * core to show a company its own traces. Traces stay private: nothing here sends them anywhere.
 * The core's module host injects it as `ctx.traces` (src/lib/module-host/official-sdk.ts
 * officialBoxTraces); a module reads it with `boxTraces(ctx)`, which fails loud where the host gives
 * none (never a stand-in).
 *
 *  - the rows: the core's own tables (model calls, tool calls, co-worker runs, jobs, module
 *    breakages) and ee's update journal, read after a cursor — the core owns those tables, so the
 *    core reads them and hands over only the columns a span may use;
 *  - the vocabulary: the core's closed sets a span is built from (trace-wire.ts plus the sets the
 *    rows are mapped through);
 *  - the release, the company owner (whose provider classifies open values), and the module tick.
 *
 * The span sets a box needs are re-exported here (./trace-sets.ts).
 */

export {
  AUDIT_CLASSES,
  MAX_SPANS_PER_BATCH,
  OPEN_VALUE_SHAPES,
  PROVIDER_KINDS,
  SPAN_KINDS,
  SPAN_OUTCOMES,
  VERSION_SHAPE,
  VIAS,
  type OpenField,
  type SpanKind,
  type SpanOutcome,
  type Via,
} from './trace-sets'

/** Where a source's reading stands: the last row read (time, id). */
export type TraceCursor = { at: Date; id: string }

/** The box's own rows, as the exporter reads them (only the columns a span may use). */
export type TraceSourceRow =
  | {
      source: 'run'
      localId: string
      /** Who it ran for, for the company's own trace view: coworker_run.requested_by_user_id (null when no person asked). */
      userId: string | null
      traceKey: string
      at: Date
      triggerKind: string
      status: string
      stopReason: string | null
      costUsd: number | null
      durationMs: number | null
    }
  | {
      source: 'llm_call'
      localId: string
      /** Who it ran for, for the company's own trace view: activity_call_log.user_id. */
      userId: string | null
      traceKey: string | null
      at: Date
      task: string | null
      model: string | null
      provider: string
      attempt: number | null
      outcome: string | null
      tokensIn: number | null
      tokensOut: number | null
      costUsd: number
      durationMs: number | null
    }
  | {
      source: 'tool_call'
      localId: string
      /** Who it ran for, for the company's own trace view: kernel_events.principal_id. */
      userId: string | null
      traceKey: string | null
      at: Date
      tool: string
      auditClass: string
      ok: boolean
      via: string | null
      durationMs: number | null
    }
  | {
      source: 'job'
      localId: string
      /** Who it ran for, for the company's own trace view: user_job_queue.user_id. */
      userId: string | null
      traceKey: string
      at: Date
      jobType: string
      ok: boolean
      attempt: number
      durationMs: number | null
    }
  | {
      source: 'upgrade'
      localId: string
      /** Who it ran for, for the company's own trace view: always null (ee's update journal has no person). */
      userId: null
      traceKey: null
      at: Date
      step: string
      ok: boolean
      rolledBack: boolean
      release: string
      durationMs: number | null
    }
  | {
      /** A company module the kernel switched off because it failed (module.failed). Its id and sentence never leave. */
      source: 'module_run'
      localId: string
      /** Who it ran for, for the company's own trace view: always null. */
      userId: null
      traceKey: null
      at: Date
    }

export type TraceSourceName = TraceSourceRow['source']

/** Rows of one source, each with the cursor it advances to. */
export type TraceSourceRows = Array<TraceSourceRow & { cursor: TraceCursor }>


/** The core's closed sets a span is built from: the wire's (trace-wire.ts) and the ones rows are mapped through. */
export type BoxTraceVocabulary = TraceVocabulary & {
  /** coworker_run.trigger_kind values (a run span's run_kind is `coworker:<kind>`). */
  coworkerTriggerKinds: readonly string[]
  /** coworker_run.stop_reason values (an error code of their own). */
  coworkerStopReasons: readonly string[]
  /** user_job_queue job types (a job span's run_kind is `job:<type>`). */
  jobTypes: readonly string[]
  /** The steps an ee update can end in (`upgrade_step:<step>`). */
  upgradeSteps: readonly string[]
  /** The core registry's public tool names (contracts/core-api.lock.json): sent as they are. */
  coreToolNames: ReadonlySet<string>
}

export type BoxTraceServices = {
  vocabulary(): Promise<BoxTraceVocabulary>
  /** Rows of one source after its cursor, oldest first, settled before `until` (late commits are not missed), at most `limit`. */
  read(source: TraceSourceName, after: TraceCursor, until: Date, limit: number): Promise<TraceSourceRows>
  /** The release this box runs. */
  appVersion(): string
  /** The company owner's user id; null while there is none. */
  companyOwner(): Promise<string | null>
  /**
   * Provides the exporter pass as the `traces` module tick on the core's job-queue tick (one runner
   * per tick, across processes). `now` is passed only by the dev/e2e harness. Returns the undo.
   */
  provideTick(tick: (now?: () => Date) => Promise<unknown>): () => void
}

/** What the host adds to a module's context for this service. */
export type WithBoxTraces = { traces: BoxTraceServices }

/** The box-side trace services of this module's context; throws when the host gives none. */
export function boxTraces(ctx: OfficialModuleContext): BoxTraceServices {
  const traces = (ctx as OfficialModuleContext & Partial<WithBoxTraces>).traces
  if (!traces) throw new Error(`module ${ctx.moduleId}: the host gives no box trace services (contracts/sdk/official/box-traces.ts)`)
  return traces
}
