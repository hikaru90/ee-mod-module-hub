// The module hub as an official module (plan/phase-module-releases.md §10, plan/phase-upgrades-u2.md §7,
// plan/phase-module-repos.md): built by scripts/module-build and loaded by the core's module host; it
// imports only the SDK. Its page (/contribute/modules) and its machine endpoints (/api/hub/modules/**)
// are routes/ (the core keeps one forwarder per mount). Its tables stay in the company schema
// (schema.ts, reached through ctx.data.companyTables()). Never self-seeded (no `system` on the manifest):
// off until the owner switches it on, on the central box only. It needs contribute-hub (installs and
// their signatures, through its ports). start() provides the summary job's handler to the core's job
// queue; stop() takes it back.
import { defineOfficialModule, moduleHubServices, type OfficialModuleContext } from 'eigen-sdk/official/hub-kit'
import { bindModuleHubContext } from './context'
import { MODULE_HUB_SUMMARY_JOB, moduleHubManifest } from './manifest'
import { createModuleHubTools } from './tools'

let unprovide: (() => void) | null = null

function stop(): void {
  unprovide?.()
  unprovide = null
}

export default defineOfficialModule({
  manifest: moduleHubManifest,
  tools: (ctx: OfficialModuleContext) => {
    bindModuleHubContext(ctx)
    return createModuleHubTools({
      deps: async () => (await import('./live')).moduleHubParts(ctx),
      summarize: async (sha) => (await import('./live')).summarizeNow(ctx, sha),
    })
  },
  start: (ctx: OfficialModuleContext) => {
    bindModuleHubContext(ctx)
    stop()
    unprovide = moduleHubServices(ctx).jobs.provide(MODULE_HUB_SUMMARY_JOB, async (job) =>
      (await import('./live')).processModuleHubSummaryJob(ctx, job),
    )
  },
  stop,
})
