import type { OfficialModuleContext } from './module'

/**
 * People and sign-in as an official module sees them (plan/phase-module-repos.md R3, wave 3b): the
 * core owns accounts, roles, invites and login-free guest access; a module asks through this
 * service, which the core's module host injects as `ctx.auth` (src/lib/module-host/official-sdk.ts).
 * `authOf(ctx)` reads it and fails loud where no host injected one (a test that gives none).
 */

/** A member's company role. */
export type MemberRole = 'owner' | 'admin' | 'member'

/** A member as a registry caller: their id and kernel roles (what they may do as themselves). */
export type AuthPerson = { id: string; roles: string[] }

/** One new member: invited by `by`, accepted at once, no mail sent (fictitious addresses). */
export type NewMember = { email: string; role: 'admin' | 'member'; name: string }

/** The login-free demo guest access settings, as the tools answer them. */
export type GuestAccessView = {
  enabled: boolean
  guest_user_id: string | null
  guest_email: string | null
  guest_name: string | null
  ai_calls_per_ip: number
}

export type GuestAccessInput = { enabled: boolean; guest_email?: string; ai_calls_per_ip?: number }

/**
 * The core's limits for login-free guest access (src/lib/server/demo/guest-access.ts; the host
 * proves at compile time that these are the core's values).
 */
export const GUEST_ACCESS_DEFAULT_EMAIL = 'sophie.wagner@northwind-studio.example'
export const GUEST_ACCESS_DEFAULT_AI_CALLS_PER_IP = 2
export const GUEST_ACCESS_MAX_AI_CALLS_PER_IP = 50

export type ModuleAuth = {
  /** The member's company role; null when there is no such member. */
  roleOf(userId: string): Promise<MemberRole | null>
  /** The member as a principal; null when there is no such member (or it is an AI co-worker). */
  personOf(userId: string): Promise<AuthPerson | null>
  /**
   * Makes a person a member the way people join: `by` invites (members.invite's service, no mail),
   * the invite is accepted in a signed-out session and creates the account (email verified).
   */
  addMember(by: AuthPerson, member: NewMember): Promise<AuthPerson>
  /**
   * Login-free guest access (the one-click entry on /login; core auth). Reading needs an owner or
   * admin, changing it the owner (the core refuses others with permission_denied); a change is
   * audited as `demo.guest_access_changed` from source `demo`.
   */
  guestAccess: {
    read(actorId: string): Promise<GuestAccessView>
    configure(actorId: string, input: GuestAccessInput): Promise<GuestAccessView>
  }
}

/** What the host adds to a module's context for this service. */
export type WithAuth = { auth: ModuleAuth }

/** The auth service of this module's context; throws when the host injected none. */
export function authOf(ctx: OfficialModuleContext): ModuleAuth {
  const auth = (ctx as OfficialModuleContext & Partial<WithAuth>).auth
  if (!auth) throw new Error(`module ${ctx.moduleId}: its context has no auth service (the core's module host injects ctx.auth)`)
  return auth
}

// ── appended (website on the SDK): mail-only API keys a deployed app sends mail with ─────────────

export type ModuleApiKeys = {
  /**
   * A new API key of `userId` with "Can send mail" on and MCP off (user_api_key): the raw key exists
   * once, on its way to the caller; the core keeps only its hash.
   */
  mintMailKey(input: { userId: string; name: string }): Promise<{ id: string; raw: string }>
  /** Switches the key off (it stops working at once). */
  revoke(id: string): Promise<void>
}

export type WithApiKeys = { apiKeys: ModuleApiKeys }

/** The API-key service of this module's context; throws when the host injected none. */
export function apiKeysOf(ctx: OfficialModuleContext): ModuleApiKeys {
  const keys = (ctx as OfficialModuleContext & Partial<WithApiKeys>).apiKeys
  if (!keys) throw new Error(`module ${ctx.moduleId}: its context has no API-key service (the core's module host injects ctx.apiKeys)`)
  return keys
}

// ── drive on the SDK (appended): the company-role rule ──────────────────────────────────────────
/**
 * Owner and admins run the company (the core's `isAdminRole`, src/lib/server/auth/roles.ts, which
 * re-exports this one). Every admin-only capability of the core's capability rules
 * (src/lib/server/auth/capabilities.ts: `company.manage`, `drive.run_apps`, …) is this rule.
 */
export function isAdminRole(role: MemberRole | null): boolean {
  return role === 'owner' || role === 'admin'
}
