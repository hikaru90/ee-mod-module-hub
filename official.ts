// The module hub as an official module (plan/phase-module-releases.md §10, plan/phase-upgrades-u2.md §7):
// built by scripts/module-build into modules-dist/module-hub/<version>/ and loaded by the core's module
// host at boot. Its page (/contribute/modules) and its machine endpoints (/api/hub/modules) are routes/;
// its tables stay in the core's schema (src/lib/server/db/module-hub.schema.ts). Never self-seeded (no
// `system` on the manifest): off until the owner switches it on, on the central box only. start()
// provides the summary job's handler to the core's job queue; stop() takes it back.
import { MODULE_HUB_SUMMARY_JOB } from '$lib/server/job-queue/constants'
import { provideModuleJobHandler } from '$lib/server/job-queue/module-jobs'
import { moduleHubManifest } from './manifest'
import { createModuleHubTools } from './tools'

let unprovide: (() => void) | null = null

export default {
  manifest: moduleHubManifest,
  tools: () => createModuleHubTools(),
  start: () => {
    unprovide = provideModuleJobHandler(MODULE_HUB_SUMMARY_JOB, async (job) =>
      (await import('./live')).processModuleHubSummaryJob(job),
    )
  },
  stop: () => {
    unprovide?.()
    unprovide = null
  },
}
