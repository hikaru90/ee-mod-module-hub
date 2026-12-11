import type { ModuleHubDeps } from './service'
import type { SummarizeDeps } from './summarize'
import type { ModuleSummaryDto } from './types'
import { drizzle } from 'drizzle-orm/postgres-js'
import { z } from 'zod'
import { hubServices, moduleHubServices, type HubInstallAuth, type HubInstallDirectory, type OfficialModuleContext } from 'eigen-sdk/official/hub-kit'
import { bundleDir, fsBundleStorage } from './bundles'
import { dbModuleHubStore } from './db-store'
import { InstallRefused } from './http'
import { MODULE_HUB_MODULE_ID, MODULE_HUB_SUMMARY_JOB } from './manifest'
import * as schema from './schema'
import { summarizeVersion } from './summarize'

/**
 * Live wiring of the module hub (plan/phase-upgrades-u2.md §7), on the central box, all through the
 * SDK context (imported lazily, so loading the module touches no database): the DB store over the app
 * pool (company-level tables, schema.ts); bundles under $EE_STATE_DIR/module-hub/bundles; receipts
 * signed with the MODULE_HUB_SIGNING_KEY ee secret and naming this box's ORIGIN; the core's lock as the
 * catalog; summaries as a job-queue job through the gateway, on the company's AI provider, attributed
 * to the owner. Everything resolves at use and fails loud when unset — no defaults. The request
 * authentication is the contribute hub's, through its port `contribute-hub.install-auth`, and the
 * listing hides revoked installs through its port `contribute-hub.installs`: no module imports another.
 */

/** Everything of the hub's deps but the request authentication. */
export type ModuleHubParts = Omit<ModuleHubDeps, 'authenticate'>

async function enqueueSummary(ctx: OfficialModuleContext, bundleSha256: string): Promise<void> {
  const host = moduleHubServices(ctx)
  const owner = await host.companyOwnerId()
  if (!owner) throw new Error('the company has no owner, so no module summary can be queued')
  await host.jobs.enqueueForPerson({
    personId: owner,
    jobType: MODULE_HUB_SUMMARY_JOB,
    runAfter: new Date(),
    dedupeKey: `module-hub-summary:${bundleSha256}`,
    payload: { bundleSha256 },
  })
}

let partsPromise: Promise<ModuleHubParts> | null = null

export function moduleHubParts(ctx: OfficialModuleContext): Promise<ModuleHubParts> {
  partsPromise ??= (async (): Promise<ModuleHubParts> => {
    const host = moduleHubServices(ctx)
    const installs = () => ctx.ports.get<HubInstallDirectory>('contribute-hub.installs')
    return {
      now: () => Date.now(),
      store: dbModuleHubStore(drizzle(await ctx.data.companyTables(), { schema }), async () => (await installs()).activeInstallIds()),
      bundles: fsBundleStorage(bundleDir(await host.stateDir())),
      signingKey: () => host.signingKey(),
      // The origin named in a receipt: scheme://host[:port] of ORIGIN.
      origin: async () => new URL(await hubServices(ctx).origin()).origin,
      catalog: host.catalog(),
      enqueueSummary: (sha) => enqueueSummary(ctx, sha),
    }
  })().catch((err) => {
    partsPromise = null
    throw err
  })
  return partsPromise
}

/** The hub's deps with the contribute hub's authentication of a signed request (its refusal answered as is). */
export async function moduleHubDeps(ctx: OfficialModuleContext): Promise<ModuleHubDeps> {
  return {
    ...(await moduleHubParts(ctx)),
    authenticate: async (req) => {
      const out = await (await ctx.ports.get<HubInstallAuth>('contribute-hub.install-auth')).authenticate(req)
      if (!out.ok) throw new InstallRefused(out.status, out.code, out.message)
      return { installId: out.installId }
    },
  }
}

/** Whether this install is the module hub (the owner switched the module on). */
export function moduleHubActive(ctx: OfficialModuleContext): Promise<boolean> {
  return ctx.activations.get(MODULE_HUB_MODULE_ID)
}

async function summarizeDeps(ctx: OfficialModuleContext): Promise<SummarizeDeps> {
  const parts = await moduleHubParts(ctx)
  const host = moduleHubServices(ctx)
  return {
    store: parts.store,
    bundles: parts.bundles,
    chat: (input) => ctx.llm.chat(input),
    runAsOwner: async (fn) => {
      const owner = await host.companyOwnerId()
      if (!owner) throw new Error('the company has no owner, so there is no company AI provider to summarise with')
      return ctx.people.asPerson(owner, () => ctx.llm.onCompanyProvider(() => fn(owner)))
    },
    language: (userId) => host.outputLanguage(userId),
    instruction: (language) => host.outputLanguageInstruction(language),
    assertOutputScript: (text, opts) => ctx.llm.assertOutputScript(text, opts),
    now: () => new Date(),
  }
}

/** module_hub.summarize: write the summary now. */
export async function summarizeNow(ctx: OfficialModuleContext, bundleSha256: string): Promise<ModuleSummaryDto> {
  return summarizeVersion(await summarizeDeps(ctx), bundleSha256)
}

const jobPayload = z.object({ bundleSha256: z.string().regex(/^[0-9a-f]{64}$/) }).strict()

/** The job-queue job queued after a publish. */
export async function processModuleHubSummaryJob(ctx: OfficialModuleContext, job: { payload: Record<string, unknown> }): Promise<void> {
  const parsed = jobPayload.safeParse(job.payload)
  if (!parsed.success) throw new Error(`module hub summary job has no valid bundleSha256: ${parsed.error.issues[0]?.message ?? 'invalid'}`)
  await summarizeNow(ctx, parsed.data.bundleSha256)
}
