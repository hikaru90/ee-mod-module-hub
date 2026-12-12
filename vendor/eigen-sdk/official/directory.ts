import type { OfficialModuleContext } from './module'

/**
 * The company's directory as an official module may read it (plan/phase-module-repos.md,
 * "auth/principals"): display names of members and of former members, and the member groups
 * (Settings → Members → Groups) with who is in them right now. Observations only. The core owns
 * members and groups; a module that keeps member ids (an owner, a share with a person or a group)
 * shows them through this service, never by reading the core's tables. The core's module host
 * injects it as `ctx.directory` (src/lib/module-host/official-sdk.ts); `directoryOf(ctx)` reads it
 * and fails loud where no host injected one.
 */

/** A member group and its members now. */
export type DirectoryGroup = { id: string; name: string; memberIds: string[] }

export type ModuleDirectory = {
  /** Every member of the company (people and AI co-workers) by user id → their name, else their email. */
  memberNames(): Promise<Map<string, string>>
  /** Removed members by user id → how they read now (never their name: GDPR). */
  formerMemberNames(): Promise<ReadonlyMap<string, string>>
  /** How a removed member the core no longer lists reads, in the language of the current request. */
  formerMemberLabel(): string
  /** Every member group with its members as they are now. */
  groups(): Promise<DirectoryGroup[]>
  /**
   * Appended (calendar on the SDK): every member of the company (people and AI co-workers, as
   * Settings → Members lists them) with their name and sign-in address. Messages and calls read the
   * same list (picture route and kind added for them).
   */
  members(): Promise<DirectoryMember[]>
}

/** A member as the directory lists them (appended, calendar on the SDK). */
export type DirectoryMember = {
  id: string
  name: string
  email: string
  /** The profile picture route, null before the person adds one (added for messages and calls). */
  image: string | null
  kind: 'human' | 'coworker'
}

/** What the host adds to a module's context for this service. */
export type WithDirectory = { directory: ModuleDirectory }

/** The directory service of this module's context; throws when the host injected none. */
export function directoryOf(ctx: OfficialModuleContext): ModuleDirectory {
  const directory = (ctx as OfficialModuleContext & Partial<WithDirectory>).directory
  if (!directory)
    throw new Error(`module ${ctx.moduleId}: its context has no directory service (the core's module host injects ctx.directory)`)
  return directory
}

// ── drive step 4 (appended): an account's name ───────────────────────────────────────────────────
/** Who an account is by name: a member or an AI co-worker (not a removed co-worker), as the core's `accountOf`. */
export type ModuleAccountNames = {
  /** The account's name ('' when it has none), or null when there is no such account. */
  nameOf(accountId: string): Promise<string | null>
}

/** What the host adds to a module's context for account names. */
export type WithAccountNames = { accountNames: ModuleAccountNames }

/** The account names of this module's context; throws when the host injected none. */
export function accountNamesOf(ctx: OfficialModuleContext): ModuleAccountNames {
  const names = (ctx as OfficialModuleContext & Partial<WithAccountNames>).accountNames
  if (!names) throw new Error(`module ${ctx.moduleId}: its context has no account names (the core's module host injects ctx.accountNames)`)
  return names
}
