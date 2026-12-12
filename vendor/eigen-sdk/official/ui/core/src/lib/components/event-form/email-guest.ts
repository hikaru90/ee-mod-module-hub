/** Someone outside the company, by address (a name when one is known, e.g. from a mail). */
export type EmailGuest = { email: string; name: string | null }
// A syntax check to flag typos at once; the server validates every address again.
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/
export const isEmail = (e: string) => EMAIL.test(e)
