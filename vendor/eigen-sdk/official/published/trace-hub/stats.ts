// Published by the trace-hub module (plan/phase-module-repos.md R5): how trace_hub.stats groups,
// for the core's product signals page (Settings → Product signals hub). Imports nothing; the SDK
// carries a byte copy in contracts/sdk/official/published/trace-hub/ (published.spec).

export const STATS_GROUPS = ['tool', 'model', 'log_context', 'app_version', 'day', 'kind', 'error_code'] as const
export type StatsGroup = (typeof STATS_GROUPS)[number]

/** One row of trace_hub.stats. */
export type StatsRow = { key: string | null; spans: number; errors: number; errorRate: number; installs: number; p50Ms: number | null; p95Ms: number | null; tokensIn: number; tokensOut: number; costUsd: number }

/** What trace_hub.stats answers. */
export type HubStats = { from_day: string; to_day: string; rows: StatsRow[] }
