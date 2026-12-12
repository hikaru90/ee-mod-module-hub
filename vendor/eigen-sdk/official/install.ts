import type { OfficialModuleContext } from './module'

/**
 * This install and its company as an official module may read them (plan/phase-module-repos.md R3,
 * contribute's move onto the SDK): the app's version, the makers' hub this install talks to, the
 * sealed key directory beside the company root key, the company's name, owner and AI provider, and
 * the display names of its people. The core's module host injects them as `ctx.install`
 * (src/lib/module-host/official-sdk.ts officialInstallServices); `installOf(ctx)` reads them and
 * fails loud where no host injected any (never a stand-in).
 *
 * Imports only SDK types: vendorable as is.
 */

/** A purpose-bound seal under the install's master key (AES-256-GCM envelope; the key never leaves the core). */
export type InstallSealer = {
  /** Seals `plaintext`; `aad` is bound to the result. */
  seal(plaintext: string, aad: string): string
  /** Opens what `seal` (with the same purpose and aad) produced; throws on anything else. */
  open(sealed: string, aad: string): string
}

export type InstallServices = {
  /** The running app's version (the core's APP_VERSION). */
  appVersion: string
  /** The central Contribute board's origin as configured (CONTRIBUTE_HUB_URL, unparsed); undefined when unset. No default. */
  makersHubUrl(): string | undefined
  /** The server's sealed key directory (COMPANY_KEYS_DIR, else $EE_STATE_DIR/company-keys); throws when neither is set. */
  keysDir(): Promise<string>
  /**
   * A sealer whose key is derived for `purpose` only from TENANT_MASTER_KEY: sha256(`${purpose}:${master}`).
   * Throws when TENANT_MASTER_KEY is not set.
   */
  sealer(purpose: string): InstallSealer
  company: {
    /** The company's name (Settings → Company, else the founding interview); null until named. */
    name(): Promise<string | null>
    /** The owner's user id; null before the company has an owner. */
    ownerId(): Promise<string | null>
    /** Whether the company's AI provider (the owner's) is set up and ready. */
    providerReady(): Promise<boolean>
  }
  people: {
    /**
     * Display names by user id: every member (name, else email) and every removed member as the
     * localized "Former member" (no name is kept: GDPR). For showing who did what only.
     */
    displayNames(): Promise<Map<string, string>>
    /** How a removed member reads, in the current request's language. */
    formerMemberLabel(): string
  }
  /**
   * Company activity done by a person (the activity feed): like `ctx.events.emit`, stamped with this
   * module's source, plus who did it. The type must be in the core event catalog under this module.
   */
  activity: {
    emit(type: string, principalId: string, payload: Record<string, unknown> | null): Promise<void>
  }
}

/** What the host adds to a module's context for this service. */
export type WithInstall = { install: InstallServices }

/** The install services of this module's context; throws when the host injected none. */
export function installOf(ctx: OfficialModuleContext): InstallServices {
  const install = (ctx as OfficialModuleContext & Partial<WithInstall>).install
  if (!install) throw new Error(`module ${ctx.moduleId}: its context has no install services (the core's module host injects ctx.install)`)
  return install
}

