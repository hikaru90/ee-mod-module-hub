/** Someone outside the company, by address (a name when one is known, e.g. from a mail). */
export type EmailGuest = { email: string; name: string | null }
// A syntax check to flag typos at once; the server validates every address again.
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/
export const isEmail = (e: string) => EMAIL.test(e)
/**
 * Someone outside the company the person may know (email.recipient_suggest's answer: a contact, or
 * someone their mailboxes mailed with). The guest picker leaves `member` answers out — colleagues come
 * from its `people`.
 */
export type GuestSuggestion = { name: string | null; address: string; source: 'member' | 'contact' | 'history' }
