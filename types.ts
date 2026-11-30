import type { ModuleReceiptV1 } from '../../contracts/module-receipt'
import type { ModuleRunState } from '../../contracts/module-workload'
import type { ModuleSummaryDto } from '$lib/server/db/module-hub.schema'

/**
 * The module hub's vocabulary as the owner (and the owner's agent) reads it
 * (plan/phase-upgrades-u2.md §7). Pure — type-only imports, no server code — so the
 * Contribute → Modules page shares it.
 */

// Stored in the core's tables (src/lib/server/db/module-hub.schema.ts), so typed there.
export type { HubFileDto, ModuleSummaryDto } from '$lib/server/db/module-hub.schema'

export type HubModuleListItem = {
  installId: string
  moduleId: string
  name: string
  description: string
  latestVersion: string
  latestBundleSha256: string
  versions: number
  firstPublishedAt: string
  lastPublishedAt: string
}

export type HubVersionListItem = {
  bundleSha256: string
  version: string
  commit: string
  publishedAt: string
  summary: ModuleSummaryDto | null
}

export type HubRunDto = {
  installId: string
  bundleSha256: string
  version: string
  state: ModuleRunState
  reportedAt: string
}

export type HubModuleDetail = {
  module: HubModuleListItem
  /** Newest first. */
  versions: HubVersionListItem[]
  /** The installs running (or having reported) any version of it. */
  runs: HubRunDto[]
}

export type HubVersionDetail = {
  installId: string
  moduleId: string
  bundleSha256: string
  version: string
  commit: string
  coreApi: string
  /** The receipted module.yaml (canonical JSON form). */
  manifest: Record<string, unknown>
  uses: Record<string, unknown>
  provides: Record<string, unknown>
  permissions: Record<string, unknown>
  deprecatedUses: string[]
  bytes: number
  files: number
  receipt: ModuleReceiptV1
  publishedAt: string
  summary: ModuleSummaryDto | null
  summaryAt: string | null
}

export type HubFileContent =
  | { path: string; size: number; binary: false; content: string; truncated: boolean }
  | { path: string; size: number; binary: true }
