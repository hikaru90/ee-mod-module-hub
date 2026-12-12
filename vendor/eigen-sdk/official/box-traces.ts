import type { OfficialModuleContext } from './module'
import type { TraceVocabulary } from './trace-wire'

/**
 * The box side of product signals (plan/traces-phone-home.md §3; plan/phase-module-repos.md wave 4a):
 * what the traces module needs from the core to export a box's own trace rows to the makers' hub.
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
 * The hub transport is not here: it is Contribute's install identity, reached through its port
 * `contribute.install-identity` (TraceHubPort below), so one signed identity per install.
 *
 * The trace-hub wire constants a box needs are re-exported here (published/trace-hub/wire.ts).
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
} from './published/trace-hub/wire'

/** Where a source's reading stands: the last row read (time, id). */
export type TraceCursor = { at: Date; id: string }

/** The box's own rows, as the exporter reads them (only the columns a span may use). */
export type TraceSourceRow =
  | {
      source: 'run'
      localId: string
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
      traceKey: null
      at: Date
    }

export type TraceSourceName = TraceSourceRow['source']

/** Rows of one source, each with the cursor it advances to. */
export type TraceSourceRows = Array<TraceSourceRow & { cursor: TraceCursor }>

export type TraceHubResponse = { status: number; text: string }

/** The makers' hub, as the box reaches it: the install's identity and transport are Contribute's (one per install). */
export type TraceHub = {
  config(): { ok: true } | { ok: false; message: string }
  /** The install is registered with the hub and not refused. */
  ready(): Promise<{ ok: true } | { ok: false; revoked: boolean; message: string }>
  /** A signed request; throws when there is no answer. */
  send(req: { method: 'POST' | 'DELETE'; path: string; body: string }): Promise<TraceHubResponse>
  /** 401: the hub does not know this install (any more) — register again next tick. */
  unauthorized(): Promise<void>
}

/** The port Contribute provides for this: its install identity, as far as the traces exporter uses it. */
export const INSTALL_IDENTITY_PORT = 'contribute.install-identity'
export type TraceHubPort = { traceHub: TraceHub }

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
