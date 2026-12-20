import { getDomain } from 'tldts'
import { z } from 'zod'

/**
 * The one hostname rule on the kernel side (plan/domains-one-claim.md D2), an SDK piece (wave 4a,
 * plan/phase-module-repos.md: a pure helper, group (b)): hosting, per-app domains, the domains
 * module and the email platform all use it; the core reads it through src/lib/domains/hostname.ts.
 * Needs the npm packages `zod` and `tldts` (the public suffix list). ee keeps its own copy (`ee/src/spec.ts` HOSTNAME, a separate binary);
 * a spec holds the two in agreement.
 *
 * The 253-character cap is a length limit, not part of the pattern: the pattern
 * reaches models in every tool schema that takes a host, and grammar-constrained
 * providers (vLLM/xgrammar, e.g. OpenRouter's OpenInference) refuse a whole request
 * whose schema uses a lookahead. See src/lib/kernel/tool-schema-portable.spec.ts.
 */
export const HOSTNAME_MAX_LENGTH = 253

/** The label rule alone; a host also stays within HOSTNAME_MAX_LENGTH. */
export const HOSTNAME = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/

/** Lowercase, at least two labels, a letter-first top-level label, no scheme, path or trailing dot, at most 253 characters. */
export function isHostname(value: string): boolean {
  return value.length <= HOSTNAME_MAX_LENGTH && HOSTNAME.test(value)
}

/** A typed host name, trimmed and lowercased, then checked. */
export const hostnameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(HOSTNAME_MAX_LENGTH, 'a host name is at most 253 characters')
  .regex(HOSTNAME, 'a host name like shop.example.com')

/**
 * The domain a company owns for a host (eigenenterprise.app for
 * rtc.one.eigenenterprise.app), from the public suffix list (tldts), private
 * suffixes included (acme.github.io is its own domain). Null for a bare suffix.
 */
export function registrableDomainOf(host: string): string | null {
  return getDomain(host, { allowPrivateDomains: true })
}

// ── CRM groundwork (appended): an organisation's domain (plan/phase-crm.md C0) ──────────────────
import { addressHost, isFreeMailDomain } from './brain-intake'

/**
 * The registrable domain of what a person or module typed for a company's web presence: a bare
 * domain, a host (`www.acme.com`, `shop.acme.co.uk`), a URL (`https://www.acme.com/about`) or an email
 * address (`jane@mail.acme.com`). Structural: NFKC, lower case, scheme / path / port / trailing dot
 * cut, IDN to punycode, then the public suffix list. Throws when nothing registrable is left.
 */
export function normalizeDomain(input: string): string {
  const raw = input.normalize('NFKC').trim().toLowerCase()
  let host = raw.includes('@') && !raw.includes('/') ? addressHost(raw) : raw
  host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//, '').split(/[/?#]/, 1)[0]!.replace(/^[^@]*@/, '').replace(/:\d+$/, '').replace(/\.$/, '')
  let ascii: string
  try {
    ascii = new URL(`http://${host}`).hostname
  } catch {
    throw new Error(`"${input}" is not a domain.`)
  }
  const domain = ascii.length > 0 && isHostname(ascii) ? registrableDomainOf(ascii) : null
  if (!domain) throw new Error(`"${input}" is not a domain.`)
  return domain
}

/** The organisation domain of an input (normalizeDomain), or null when it is a free-mail domain (gmail.com, web.de, yahoo.* …). */
export function organisationDomainOf(input: string): string | null {
  const domain = normalizeDomain(input)
  return isFreeMailDomain(domain) ? null : domain
}
