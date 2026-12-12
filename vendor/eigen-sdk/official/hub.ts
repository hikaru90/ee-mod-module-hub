import type { OfficialModuleContext, OfficialModuleManifest } from './module'
import type { OAuthRelay } from './oauth-relay'
import type { TraceVocabulary } from './trace-wire'

/**
 * Services of the makers' hub modules (trace-hub, contribute-hub, connect-hub; plan/phase-module-repos.md
 * wave 3a): modules that run only on the makers' own instance and answer other installs over
 * `/api/hub/**`. The core's module host puts them on every module's context as `hub`
 * (src/lib/module-host/official-sdk.ts); a module reads them with `hubServices(ctx)`, which fails
 * loud where the host gives none (never a stand-in).
 */

/** Background work on the core's job-queue tick (one runner per tick, across processes, like core work). */
export type ModuleBackground = {
  /** The job-queue tick runs `tick` while this module is loaded; returns the undo for `stop()`. One tick per module. */
  provideTick(tick: () => Promise<unknown>): () => void
  // ── messages on the SDK (appended) ──
  /**
   * Runs `run` outside the current request's database scope and answers its result: work that
   * outlives the request that started it (a voice message's summary, fire-and-forget) or runs on
   * behalf of someone else long after it (a presence feed's lookups), whose reserved connection is
   * gone by then.
   */
  outsideRequest<T>(run: () => Promise<T>): Promise<T>
}

export type HubServices = {
  background: ModuleBackground
  /** The core's closed sets of the trace wire (contracts/sdk/official/trace-wire.ts). */
  traceVocabulary(): Promise<TraceVocabulary>
  /** This instance's own origin (ORIGIN, normalized: no trailing slash); throws when ORIGIN is not set. */
  origin(): Promise<string>
  /** The host's OAuth protocol for the sign-in relay (connect-hub). */
  oauthRelay: OAuthRelay
}

/** A hub module's manifest: internal (no sidebar entry), and tool namespaces besides its id (`trace_hub.*`). */
export type HubModuleManifest = OfficialModuleManifest & { internal: true; toolNamespaces: string[] }

/** The hub services of this module's context; throws when the host gives none. */
export function hubServices(ctx: OfficialModuleContext): HubServices {
  const hub = (ctx as OfficialModuleContext & { hub?: HubServices }).hub
  if (!hub) throw new Error(`module ${ctx.moduleId}: the host gives no hub services (contracts/sdk/official/hub.ts)`)
  return hub
}

// ── wave 5 groundwork (messages/calls on the SDK, appended): background for every module ─────────
/**
 * Any official module's job-queue tick (Messages' brain reconcile, Contribute's sharing pass), not
 * only the hub modules': the same `ModuleBackground` the host already puts on every context (under
 * `hub`), read by its own name. One tick per module; `provideTick` returns the undo for `stop()`.
 */
export function backgroundOf(ctx: OfficialModuleContext): ModuleBackground {
  return hubServices(ctx).background
}
