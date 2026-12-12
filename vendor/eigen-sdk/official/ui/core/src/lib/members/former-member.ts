import { m } from '../paraglide/messages.js'

/**
 * How a removed member reads wherever their work shows (wish f3bd0f54, GDPR):
 * "Former member" / "Ehemaliges Mitglied", never their name. Replaces
 * v0.5.54's "Ana Silva (former member)" (Contribute 81f2b4a7).
 */
export function formerMemberLabel(): string {
  return m.former_member_unknown()
}
