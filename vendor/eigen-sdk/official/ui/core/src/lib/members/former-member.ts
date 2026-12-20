import { m } from '../paraglide/messages.js'
import type { Locale } from '../paraglide/runtime'

/**
 * How a removed member reads wherever their work shows (wish f3bd0f54, GDPR):
 * "Former member" / "Ehemaliges Mitglied", never their name. Replaces
 * v0.5.54's "Ana Silva (former member)" (Contribute 81f2b4a7).
 */
export function formerMemberLabel(): string {
  return m.former_member_unknown()
}

/** A removed member as the subject of a sentence ("A former member" / "Ein ehemaliges Mitglied"); absent locale = the ambient one. */
export function aFormerMember(locale?: Locale): string {
  return m.former_member_a({}, { locale })
}
