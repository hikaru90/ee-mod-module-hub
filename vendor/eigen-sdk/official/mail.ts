import type { OfficialModuleContext } from './module'

/**
 * Mail a person may read, as an official module may ask for it (plan/phase-module-repos.md, "mail":
 * Email is core). The core decides access with Email's own rules — the mailboxes the person reads
 * (personal: only its member; shared: its group) and the Company-mail rule (the owner and admins see
 * what the company sends) — and only then reads mail, restricted to exactly that. A module never
 * reads a mailbox on its own. Subjects and snippets only; `href` opens the mail where Email shows
 * it (which checks access again). Spam and Trash are left out.
 *
 * The core's module host injects the service as `ctx.mail`; `mailOf(ctx)` reads it and fails loud
 * where no host injected one.
 */

/** One mail exchanged with the asked addresses. */
export type MailWithItem = {
  id: string
  /** Received from them, or sent to them. */
  direction: 'received' | 'sent'
  /** A mailbox the person reads (its address), or the company's own sending. */
  via: { kind: 'mailbox'; address: string } | { kind: 'company'; status: string }
  subject: string
  snippet: string | null
  at: Date
  /** Where to open it: the Inbox reader or Email › Logs. */
  href: string
}

export type ModuleMail = {
  /**
   * Mail from or to these addresses (lower case) that this person may read: the newest `limit` of
   * their mailboxes' mail, then the newest `limit` the company sent (only when the Company-mail
   * rule lets them), each newest first.
   */
  mailWith(personId: string, addresses: string[], limit: number): Promise<MailWithItem[]>
  /**
   * Appended (calls on the SDK): the company's transactional sending (Email's company mail), as a
   * system send (no body in the mail log). `isConfigured` false: mail is not set up on this server.
   */
  company: CompanyMailSender
}

/** One transactional mail from the company. */
export type CompanyMailInput = { to: string; subject: string; html: string; text: string; replyTo?: string }

export type CompanyMailSender = {
  isConfigured(): Promise<boolean>
  send(input: CompanyMailInput): Promise<unknown>
}

/** What the host adds to a module's context for this service. */
export type WithMail = { mail: ModuleMail }

/** The mail service of this module's context; throws when the host injected none. */
export function mailOf(ctx: OfficialModuleContext): ModuleMail {
  const mail = (ctx as OfficialModuleContext & Partial<WithMail>).mail
  if (!mail) throw new Error(`module ${ctx.moduleId}: its context has no mail service (the core's module host injects ctx.mail)`)
  return mail
}

// ── Appended (calendar on the SDK): the types of port `email.personal-mail` ──────────────────────

/**
 * `email.personal-mail` (Email, core): Calendar reads appointments from a member's own mail and
 * sends the invitation of an accepted one from their mailbox (plan/calendar.md §7, K4, K7). Looked up
 * at call time with `ctx.ports.get('email.personal-mail')`. `$lib/ports/email` re-exports these.
 */
export type MailPersonRef = { name: string | null; address: string }

/** A mail in a member's own personal mailbox, as the appointment reading needs it. */
export type PersonalMailRef = {
  mailbox: { id: string; address: string; aliases: string[] }
  message: {
    id: string
    mailboxId: string
    folder: string
    subject: string
    from: MailPersonRef
    to: MailPersonRef[]
    cc: MailPersonRef[]
    receivedAt: Date
    textBody: string | null
    htmlBody: string | null
  }
}

/** An invitation sent from the member's own mailbox (the iCalendar REQUEST built for it as organizer). */
/**
 * An iMIP mail sent from the member's own mailbox: an invitation (the iCalendar REQUEST built for
 * it as organizer), or with `method: 'REPLY'` their answer to someone else's invitation (the
 * REPLY built for it as the attendee; `ics` then gets the sending mailbox as that attendee).
 * `method` left out is a REQUEST — the port's first shape, which published calendar bundles send.
 */
export type PersonalInvitation = {
  mailboxId: string
  to: MailPersonRef[]
  subject: string
  text: string
  method?: 'REQUEST' | 'REPLY'
  ics: (sender: MailPersonRef) => string
}

/** A mail in any mailbox the person reads, as the invitation reading needs it. */
export type InvitationMailRef = {
  messageId: string
  folder: string
  /** `addresses`: its own and its aliases, lower case. */
  mailbox: { id: string; kind: 'personal' | 'shared'; addresses: string[] }
}

export type PersonalMail = {
  /** Who reads the mailbox: its holder, or the people of a shared one's group. */
  readers(mailboxId: string): Promise<string[]>
  /** The mail when this person may read its mailbox now (shared ones included); null otherwise. */
  invitationMail(userId: string, messageId: string): Promise<InvitationMailRef | null>
  /** The text of that mail's text/calendar parts, in order. */
  calendarParts(userId: string, messageId: string): Promise<string[]>
  /** The mail when it sits in this member's own personal mailbox; null otherwise (shared, someone else's, gone). */
  personalMail(userId: string, messageId: string): Promise<PersonalMailRef | null>
  /**
   * Sends from the member's mailbox. A refusal of the mail service (a disabled mailbox, an
   * unverified domain, a suppressed address …) is `{ sent: false, reason }`; anything else throws.
   */
  sendInvitation(
    userId: string,
    mail: PersonalInvitation,
  ): Promise<{ sent: true } | { sent: false; reason: string }>
  // ── Appended (calls on the SDK, coreApi 1.7.0; wish 69d2a3f1) ──
  /**
   * The person's own personal mailbox — the one they send from by default; null when they have
   * none, or it is disabled (nothing can be sent from it).
   */
  ownMailbox(userId: string): Promise<{ id: string; address: string } | null>
  /**
   * Sends a mail from a mailbox the person may send from (they read it and it is not disabled —
   * the Inbox's own rule), exactly like a mail they send from the Inbox: the sender check,
   * suppression and reputation of the mail service apply, and a read copy is filed in Sent (its own
   * thread). `messageId` is that Sent copy's id (where Email opens it). A refusal of the mail
   * service (not their mailbox, disabled, an invalid or suppressed address, an unverified domain,
   * mail not set up …) is `{ sent: false, reason }`; anything else throws.
   */
  send(userId: string, mail: PersonalMailSend): Promise<{ sent: true; messageId: string } | { sent: false; reason: string }>
}

/** A mail an official module sends from a person's mailbox (PersonalMail.send). */
export type PersonalMailSend = {
  mailboxId: string
  to: MailPersonRef[]
  subject: string
  text: string
  html: string
  /** One address; left out: replies go to the mailbox. */
  replyTo?: string
}
