/**
 * Port `email.mail-domains` (wave 4a, plan/phase-module-repos.md R5): the email platform's mail
 * domains and how this server sends, as Domains reads them (Settings › Domains and `domains.list`,
 * plan/domains-one-claim.md D2). Email is core, so its port types live in the SDK (the core's
 * src/lib/ports/email.ts re-exports them); a module gets the port with
 * `ctx.ports.get<EmailMailDomains>(EMAIL_MAIL_DOMAINS_PORT)`.
 *
 * Imports nothing: vendorable as is.
 */

export const EMAIL_MAIL_DOMAINS_PORT = 'email.mail-domains'

/** A DNS record a mail domain needs (the fields of the platform's `DnsRecord` Domains reads). */
export type MailRecordInput = {
  purpose: string
  type: 'MX' | 'TXT' | 'CNAME'
  name: string
  /** Null only for a DKIM key the owner published outside ee. */
  value: string | null
  priority: number | null
}

/** A mail domain as the email platform keeps it. */
export type MailDomain = {
  name: string
  /** Amazon SES verified it: mail can be sent from it. */
  sendable: boolean
  /** Receiving is switched on for it. */
  receiving: boolean
  records: readonly MailRecordInput[]
}

export type EmailMailDomains = {
  /** Every mail domain of the email platform. */
  list(): Promise<MailDomain[]>
  /** How this server sends: its own Amazon SES, the managed service, or null (email not set up). */
  mode(): Promise<'own' | 'managed' | null>
  /**
   * "Use the free address" (plan/hosted-address.md H4): adds the hosted mail domain, and hello@ on it
   * as the default sender once Amazon has verified it. Idempotent; a refusal throws a plain sentence.
   */
  useHosted(mailDomain: string, by: string): Promise<HostedMailUse>
}

/** What the email platform did with the hosted mail domain. */
export type HostedMailUse = {
  added: boolean
  /** Amazon has verified the domain: mail can go out. */
  ready: boolean
  /** hello@<mailDomain> once it is a sender (verified); null while it waits. */
  sender: { address: string; isDefault: boolean } | null
}
