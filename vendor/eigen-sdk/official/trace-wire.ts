import { z } from 'zod'
import {
  AUDIT_CLASSES,
  MAX_SPANS_PER_BATCH,
  OPEN_VALUE_SHAPES,
  PROVIDER_KINDS,
  SPAN_KINDS,
  SPAN_OUTCOMES,
  VERSION_SHAPE,
  VIAS,
} from './published/trace-hub/wire'

/**
 * The Tier A trace wire (plan/traces-phone-home.md §2), published by trace-hub
 * (published/trace-hub/wire.ts): the strict schema a box's exporter sends with and the hub parses
 * with — the allowlist on both ends, so an extra key anywhere is refused. Three of its closed sets
 * are the core's vocabulary (run kinds, error codes, log contexts): the core passes its own, a hub
 * module gets them from its host (`hubServices(ctx).traceVocabulary()`).
 */

export type TraceVocabulary<R extends readonly string[] = readonly string[], E extends readonly string[] = readonly string[]> = {
  /** coworker:<trigger>, job:<type>, upgrade. */
  runKinds: R
  /** Kernel error codes, co-worker stop reasons, upgrade steps, job_failed, module_failed, other. */
  errorCodes: E
  /** The AI task catalog's keys: every model call names one. */
  logContexts: ReadonlySet<string>
}

export function traceWire<const R extends readonly string[], const E extends readonly string[]>(v: TraceVocabulary<R, E>) {
  const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  const id = z.uuid()
  const count = z.number().int().nonnegative()
  const openTool = z.string().regex(OPEN_VALUE_SHAPES.tool)
  const openModel = z.string().regex(OPEN_VALUE_SHAPES.model)

  const span = z
    .object({
      trace_id: id,
      span_id: id,
      parent_id: id.nullable(),
      kind: z.enum(SPAN_KINDS),
      run_kind: z.enum(v.runKinds).nullable(),
      /** A core tool name, a usage_meta-classified module tool, or `other`. */
      tool: z.union([z.literal('other'), openTool]).nullable(),
      log_context: z.string().refine((x) => v.logContexts.has(x), 'not a log context').nullable(),
      model: z.union([z.literal('other'), openModel]).nullable(),
      provider_kind: z.enum(PROVIDER_KINDS).nullable(),
      tokens_in: count.nullable(),
      tokens_out: count.nullable(),
      cost_usd: z.number().nonnegative().max(10_000).nullable(),
      duration_ms: count.nullable(),
      attempt: z.number().int().min(1).max(100).nullable(),
      start_offset_ms: count,
      outcome: z.enum(SPAN_OUTCOMES),
      error_code: z.enum(v.errorCodes).nullable(),
      audit_class: z.enum(AUDIT_CLASSES).nullable(),
      via: z.enum(VIAS).nullable(),
      app_version: z.string().regex(VERSION_SHAPE),
      ee_version: z.string().regex(VERSION_SHAPE).nullable(),
      day,
    })
    .strict()

  const batch = z
    .object({
      v: z.literal(1),
      /** The local batch id: random, the hub's idempotency key. */
      batch_id: id,
      spans: z.array(span).min(1).max(MAX_SPANS_PER_BATCH),
    })
    .strict()

  return { span, batch }
}

type AnyTraceWire = ReturnType<typeof traceWire<readonly string[], readonly string[]>>
/** A span as the hub stores it (the core's own type narrows run_kind / error_code to its vocabulary). */
export type HubSpanV1 = z.infer<AnyTraceWire['span']>
export type HubTraceBatchV1 = z.infer<AnyTraceWire['batch']>
