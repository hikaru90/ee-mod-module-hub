// Published by the GitHub repos module (plan/phase-module-repos.md R5): the types of its ports.
// Imports nothing; the SDK carries a byte copy in contracts/sdk/official/published/repos/ (published.spec).

/**
 * Ports GitHub repos provides (plan/phase-module-releases.md §11): types only.
 *
 * `repos.connected`: the synced repos, for the orchestrator's "Connected GitHub repos" block
 * (plan/github-drive.md §6), and how many repos sync (the Drive header). Its provider being switched off makes the port unavailable.
 */

export type ConnectedRepoBrief = {
  fullName: string
  lastPushAt: Date | null
  openPulls: number
  /** First sentence of the assistant's summary; null without one. */
  summary: string | null
  /** The summary exists but its latest update failed or found no model. */
  summaryStale: boolean
  driveFolderId: string | null
}

export type ReposConnectedPort = {
  /** Repos that have synced (at most BRIEFS_MAX, most recently pushed first). */
  list(): Promise<ConnectedRepoBrief[]>
  /** How many repos are switched on to sync into Drive (all of them, not capped): the Drive header's count. */
  enabledCount(): Promise<number>
}
