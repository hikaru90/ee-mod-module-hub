/**
 * The host binding of the official-module SDK (plan/phase-module-repos.md R3): the few SDK values a
 * module uses outside its context (today: tool errors) are implemented by whoever runs the module —
 * the core's module host in the app, an SDK test kernel in a module's own tests. The SDK is bundled
 * into every module (its own copy), so the binding lives on globalThis under a versioned symbol, the
 * way the host surface does (`eigen.host-surface/1`). Unbound = loud failure, never a default.
 *
 * Imports nothing: vendorable as is.
 */

export const OFFICIAL_HOST_FORMAT = 'eigen.official-sdk/1'
const KEY = Symbol.for(OFFICIAL_HOST_FORMAT)

/** What the host implements. Adding a member is a minor SDK change; changing one is major. */
export type OfficialHost = {
  /** The error a tool throws to refuse a call with a kernel problem code (the host's KernelError). */
  toolError(code: string, message: string, details?: Record<string, unknown>): Error
  // ── messages on the SDK (appended) ──
  /** The HTTP status the core answers a refusal with this problem code (500 for a code it has none for). */
  problemStatus(code: string): number
}

/** Installs the host (the core at boot, a test kernel per spec). Replaces an earlier one. */
export function bindOfficialHost(host: OfficialHost): void {
  ;(globalThis as Record<symbol, unknown>)[KEY] = host
}

/** The bound host; throws when no host bound one (a module run outside the core and outside a test kernel). */
export function officialHost(): OfficialHost {
  const host = (globalThis as Record<symbol, unknown>)[KEY] as OfficialHost | undefined
  if (!host)
    throw new Error(
      `${OFFICIAL_HOST_FORMAT}: no host is bound — official modules run inside the core's module host or an SDK test kernel (contracts/sdk/official/test-kernel.ts)`,
    )
  return host
}
