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

// ── privacy mode (appended, phase-privacy-mode.md P5) ───────────────────────────────────────────
/**
 * Privacy mode as the core rules it ($lib/server/privacy): a company switch the owner or an admin
 * sets (settings.privacy_mode_set). While it is on, no member email address is shown where people
 * are listed or picked, and every human member not on the admin's shown list is a hidden person:
 * left out of people lists, "Hidden person" without a picture where their name sits on content.
 * AI co-workers are never hidden; the viewer is never hidden from themself. Off: every helper
 * returns its input unchanged. A module applies it wherever it shows people to people (a people
 * directory, pickers, share targets, presence, names on content) — never to mention resolution,
 * notifications, invites or mail delivery, which keep reading `directoryOf(ctx).members()`.
 */
export type ModulePrivacyView = {
  readonly on: boolean
  /** A human member hidden from this viewer (never a co-worker, never the viewer, never with the mode off). */
  isHidden(id: string): boolean
  /** A people list as shown: hidden people dropped, every email null. Off: the same people. */
  presentPeople<T extends { id: string; email: string }>(list: readonly T[]): Array<Omit<T, 'email'> & { email: string | null }>
  /** A people list without emails, hidden people dropped. Off: unchanged. */
  visiblePeople<T extends { id: string }>(list: readonly T[]): T[]
  /** Off: name, else email (as before). On: "Hidden person" for a hidden one; a shown person's name, never their email. */
  displayName(person: { id: string; name: string | null | undefined; email?: string | null }): string
  /** An id → name map with hidden people masked. Off: the same map. */
  maskNames(names: ReadonlyMap<string, string>): Map<string, string>
  /** A person's picture as shown: null for a hidden person. */
  imageOf(id: string, image: string | null): string | null
  /** {id, name, image?} as shown: a hidden person's name masked, picture dropped. */
  maskPerson<T extends { id: string; name: string; image?: string | null }>(person: T): T
}

export type ModulePrivacy = {
  /** The rule as it stands now for one viewer (null: no viewer — background work, company-wide output). */
  forViewer(viewerId: string | null): Promise<ModulePrivacyView>
}

/** What the host adds to a module's context for privacy mode. */
export type WithPrivacy = { privacy: ModulePrivacy }

/** The privacy-mode service of this module's context; throws when the host injected none. */
export function privacyOf(ctx: OfficialModuleContext): ModulePrivacy {
  const privacy = (ctx as OfficialModuleContext & Partial<WithPrivacy>).privacy
  if (!privacy) throw new Error(`module ${ctx.moduleId}: its context has no privacy service (the core's module host injects ctx.privacy)`)
  return privacy
}
