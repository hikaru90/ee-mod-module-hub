import type { OfficialModuleContext } from './module'

/**
 * Keys a module sealed with before the SDK existed (plan/phase-module-repos.md R3). New secrets go
 * through `ctx.secrets` (oauth.ts). A module that already keeps values sealed under a key derived
 * from the instance master key for its own purpose (GitHub repos: `repo-source-token`) needs exactly
 * that key to open them, so the host hands it out — only for the purposes the core lists for that
 * module (src/lib/module-host/official-sdk.ts LEGACY_KEY_PURPOSES: core history, like adopted tables),
 * never the master key itself. Injected as `ctx.keys`; `keysOf(ctx)` reads it and fails loud without.
 *
 * The module seals with that key itself (node:crypto, server side), in the core's envelope format
 * (src/lib/server/crypto/envelope.ts), so the values it sealed before still open.
 */

export type ModuleKeys = {
  /**
   * sha256(`<purpose>:<TENANT_MASTER_KEY>`), 32 bytes. Throws when the server has no master key, or
   * when `purpose` is not one the core lists for this module.
   */
  legacyKey(purpose: string): Promise<Uint8Array>
}

/** What the host injects as `ctx.keys` (one for every module; `keysOf` binds it to the module's id). */
export type HostKeys = {
  legacyKey(moduleId: string, purpose: string): Promise<Uint8Array>
}

export type WithKeys = { keys: HostKeys }

/** This module's legacy keys (the context's key service, bound to its id); throws when the host injected none. */
export function keysOf(ctx: OfficialModuleContext): ModuleKeys {
  const keys = (ctx as OfficialModuleContext & Partial<WithKeys>).keys
  if (!keys) throw new Error(`module ${ctx.moduleId}: its context has no keys service (the core's module host injects ctx.keys)`)
  return { legacyKey: (purpose) => keys.legacyKey(ctx.moduleId, purpose) }
}
