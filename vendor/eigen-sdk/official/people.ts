import type { Locale } from './i18n'

/**
 * The company's people as an official module may read them (plan/phase-module-repos.md,
 * "auth/principals"): observations only (who is a member, their roles, their own settings).
 */
export type ModuleMember = {
  id: string
  name: string
  /** Kernel roles (admin, member, …), as a tool call's principal carries them. */
  roles: string[]
}

export type ModulePeople = {
  /** Every human member of the company (AI co-workers are not people). */
  members(): Promise<ModuleMember[]>
  /** The person's own time zone (Settings → Notifications), null when they set none. */
  timeZone(personId: string): Promise<string | null>
  /** The language the person sees the app in. */
  uiLocale(personId: string): Promise<Locale>
  /** Runs `fn` inside the person's row-level-security scope (a background job acting for them). */
  asPerson<T>(personId: string, fn: () => Promise<T>): Promise<T>
}

// ── co-workers on the SDK (appended): a profile picture's address, as the core's $lib/profile/profile
// has it (the UI kit vendors that file, so it cannot import the SDK); src/lib/module-host/official-sdk.ts
// checks the route is the same literal, and official-sdk.spec the same answers.

/** The authenticated route that serves a profile picture by its SHA-256. */
export const AVATAR_ROUTE = '/api/people/avatar' as const

const SHA256 = /^[0-9a-f]{64}$/

/** Whether `v` is a picture's SHA-256 (64 lowercase hex). */
export const isAvatarSha = (v: unknown): v is string => typeof v === 'string' && SHA256.test(v)

/** The picture's URL; throws for anything but a SHA-256. */
export function avatarUrl(sha256: string): string {
  if (!isAvatarSha(sha256)) throw new Error(`not a sha256: ${sha256}`)
  return `${AVATAR_ROUTE}/${sha256}`
}
