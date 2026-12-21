/**
 * The Company area (Contribute 0e10c045, 2026-12-01): Settings had grown too
 * much, so who the company is and who works in it — its name and logo, members
 * and invites, the org chart, its AI co-workers, its brand and its brain — is its own
 * sidebar entry with its own tabs. The pages keep their addresses (nothing
 * moved, nothing to redirect); only the navigation that leads to them changed. Which sections
 * someone sees comes from their capability set, so no tab leads to a 403.
 */

import type { Pathname } from '../../../app-types'
import { canOpen, type Capabilities } from '../access/capabilities'
import { m } from '../paraglide/messages.js'
import type { Locale } from '../paraglide/runtime'

/** Message options: a locale other than the ambient one (quick search names sections in the caller's). */
type In = { locale?: Locale }

export type CompanySection = {
  id: string
  name: string
  /** The name in a given language (search.quick, read on the server in the caller's UI language). */
  nameIn: (locale: Locale) => string
  href: Pathname
  /** Further path prefixes that belong to this section (its pages that are not below `href`). */
  match?: readonly Pathname[]
}

/** A section whose name is read in the current locale each time (Paraglide), not frozen at import. */
const section = (
  id: string,
  name: (o: In) => string,
  href: Pathname,
  match?: readonly Pathname[],
): CompanySection => ({
  id,
  get name() {
    return name({})
  },
  nameIn: (locale: Locale) => name({ locale }),
  href,
  ...(match ? { match } : {}),
})

export const COMPANY_SECTIONS: readonly CompanySection[] = [
  // The company's name and logo (top left of the app) — owner and admins.
  section('company', (o) => m.nav_company_profile({}, o), '/settings/company'),
  section('members', (o) => m.nav_company_members({}, o), '/settings/members'),
  // Who reports to whom, people and AI co-workers (plan/phase-ai-coworkers.md C5) — every member;
  // a seat's profile is below it (/settings/org/[id]).
  section('org', (o) => m.nav_company_org({}, o), '/settings/org'),
  // AI Co-workers is a Company section, not a sidebar entry of its own (Contribute d432ec2c,
  // 2026-12-03): its page keeps its address (/coworkers) and wears the Company header;
  // /settings/coworkers still redirects there.
  section('coworkers', (o) => m.nav_company_coworkers({}, o), '/coworkers'),
  // Brand is company identity (Contribute 8a2ddc1d, 2026-12-03): out of Settings, into Company;
  // its pages keep their address (/brand and below).
  section('brand', (o) => m.nav_company_brand({}, o), '/brand'),
  // The company brain is a Company tab, "Firmengehirn" in German (owner, 2026-12-04): it used to sit
  // under Projects' frame, so the Ask bar's brain icon seemed to land on Projects. Its pages keep their
  // addresses (/m/memory/capture and below, /m/memory/overview, /m/memory/settings) — nothing to redirect.
  section('brain', (o) => m.brain_title({}, o), '/m/memory/capture', [
    '/m/memory/overview',
    '/m/memory/settings',
  ]),
  // The business ledger (GoBD): the archive first, the journal later — every member (their own documents).
  section('ledger', (o) => m.nav_company_ledger({}, o), '/ledger/archive', ['/ledger']),
]

export function companySections(capabilities: Capabilities): CompanySection[] {
  return COMPANY_SECTIONS.filter((s) => canOpen(capabilities, s.href))
}

/** Where the sidebar's Company entry leads: the first section this person may open, or null (no entry). */
export function companyHome(capabilities: Capabilities): Pathname | null {
  return companySections(capabilities)[0]?.href ?? null
}

/** The current Company section for a path (segment prefix), or null outside the area. */
export function currentCompanySection(pathname: string): string | null {
  const under = (p: string) => pathname === p || pathname.startsWith(`${p}/`)
  const hit = COMPANY_SECTIONS.find((s) => [s.href, ...(s.match ?? [])].some(under))
  return hit?.id ?? null
}

/** Every path prefix of these sections (the sidebar's Company entry is current on all of them). */
export function companyPrefixes(sections: readonly CompanySection[]): Pathname[] {
  return sections.flatMap((s) => [s.href, ...(s.match ?? [])])
}
