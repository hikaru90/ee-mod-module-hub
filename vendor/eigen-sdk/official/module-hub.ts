import { hubServices, type HubServices } from './hub'
import type { OfficialModuleContext } from './module'

/**
 * Host services of the module hub (modules/module-hub; plan/phase-upgrades-u2.md §6–§7,
 * plan/phase-module-repos.md): what the hub needs from the core it runs on. The core's module host
 * puts them on the hub services as `moduleHub` (src/lib/module-host/hub-services.ts); a module reads
 * them with `moduleHubServices(ctx)`, which fails loud where the host gives none (never a stand-in).
 * Everything resolves at use and fails loud when unset — no defaults.
 */

/** What the hub offers a module: the running core's lock, its core-api version and the deprecated items. */
export type ModuleHubCatalog = {
  coreApi: string
  tools: ReadonlySet<string>
  events: ReadonlySet<string>
  slots: ReadonlySet<string>
  /** Deprecated contract items in the deprecation notation (`tool:<name>`, `event:<type>`, `slot:<name>`). */
  deprecated: ReadonlySet<string>
}

/** One job-queue job of a module, as the drain hands it over. */
export type ModuleHubJob = { jobType: string; payload: Record<string, unknown>; userId?: string }

export type ModuleHubServices = {
  /** The core's contracts/core-api.lock.json, CORE_API_VERSION and DEPRECATIONS: a hub checks against its own core. */
  catalog(): ModuleHubCatalog
  /** The hub's Ed25519 receipt key, base64 DER PKCS#8 (the `MODULE_HUB_SIGNING_KEY` ee secret); throws when unset. */
  signingKey(): Promise<string>
  /** The ee state dir (`EE_STATE_DIR`), or undefined when the server runs without the substrate. */
  stateDir(): Promise<string | undefined>
  /** The company owner's user id; null when the company has none. */
  companyOwnerId(): Promise<string | null>
  /** The language the person reads in (their preferred language, `en` when none). */
  outputLanguage(personId: string): Promise<string>
  /** The gateway's instruction to write the whole text in `language`. */
  outputLanguageInstruction(language: string): string
  /** The core's job queue, for the module's own job type. */
  jobs: {
    /** The drain runs `jobType` through `handler` while the module is loaded; returns the undo for `stop()`. */
    provide(jobType: string, handler: (job: ModuleHubJob) => Promise<void>): () => void
    /** Queues a job for a person (deduplicated by `dedupeKey`). */
    enqueueForPerson(job: { personId: string; jobType: string; runAfter: Date; dedupeKey: string; payload: Record<string, unknown> }): Promise<void>
  }
}

/** The module hub's host services of this module's context; throws when the host gives none. */
export function moduleHubServices(ctx: OfficialModuleContext): ModuleHubServices {
  const services = (hubServices(ctx) as HubServices & { moduleHub?: ModuleHubServices }).moduleHub
  if (!services) throw new Error(`module ${ctx.moduleId}: the host gives no module hub services (contracts/sdk/official/module-hub.ts)`)
  return services
}
