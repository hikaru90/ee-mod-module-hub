// Published by the trace-hub module (plan/phase-module-repos.md R5): the Tier A wire format a box's
// traces exporter sends to /api/hub/traces (plan/traces-phone-home.md §2). Imports nothing; the SDK
// carries a byte copy in contracts/sdk/official/published/trace-hub/ (published.spec) and builds the
// strict schema both ends parse with from it (contracts/sdk/official/trace-wire.ts). The closed sets
// that are the core's vocabulary (run kinds, error codes, log contexts) are handed in by the host.

/** What a span is about. */
export const SPAN_KINDS = ['run', 'llm_call', 'tool_call', 'job', 'upgrade', 'module_run'] as const
export type SpanKind = (typeof SPAN_KINDS)[number]

export const SPAN_OUTCOMES = ['ok', 'error', 'stopped', 'rolled_back'] as const
export type SpanOutcome = (typeof SPAN_OUTCOMES)[number]

export const AUDIT_CLASSES = ['read', 'mutate', 'external'] as const
/** How a tool call reached the registry: a person directly, the brain for a person, a company module. */
export const VIAS = ['person', 'brain', 'module'] as const
export type Via = (typeof VIAS)[number]

/** activity_call_log.provider values a model call has (activity/gateway-providers.ts). */
export const PROVIDER_KINDS = ['eurouter', 'openrouter', 'platform', 'llm'] as const

/**
 * The shape an open value must have before it is even asked about: a module tool name, a model id.
 * Structure only (no meaning): a value of another shape is withheld, never classified or sent.
 */
export const OPEN_VALUE_SHAPES = {
  tool: /^[a-z][a-z0-9_-]{0,60}\.[a-z][a-z0-9_]{0,60}$/,
  model: /^[A-Za-z0-9][A-Za-z0-9._:/@+-]{0,119}$/,
} as const
export type OpenField = keyof typeof OPEN_VALUE_SHAPES

/** A release as ee names it (eigenenterprise-<version>-<sha>), or a bare semver. */
export const VERSION_SHAPE = /^(eigenenterprise-)?\d+\.\d+\.\d+(-[0-9a-z.]{1,40})?$/

/** One send: at most this many spans (the hub refuses more). */
export const MAX_SPANS_PER_BATCH = 500

