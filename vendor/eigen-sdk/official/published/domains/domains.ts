// Published by the domains module (plan/phase-module-repos.md R5): what `domains.list` and the other
// domains.* tools answer, the shared host rules (what a host shows, how it stands) and the states of a
// bought domain — the wire format the core (security, onboarding, ee's targets, the control-plane
// contract) and other modules (website, email) read. Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/domains/ (published.spec). Structure only, no model.

// ── a bought domain (the control plane's states, plan/managed-domains.md) ─────────────────────────

export const DOMAIN_STATES = ['charging', 'registering', 'configuring', 'active', 'failed'] as const
export type DomainState = (typeof DOMAIN_STATES)[number]

/**
 * When os makes a bought domain a mail domain itself (DM5): once it is
 * active. The control plane already makes it one while `configuring` (DKIM
 * needs the SES identity before the domain can turn active), so os's step is
 * a safety net: idempotent, and harmless when the domain is a mail domain.
 */
export const MAIL_READY_STATES: readonly DomainState[] = ['active']

/** A domain bought through eigenEnterprise, as the control plane lists it. */
export type BoughtDomain = {
  name: string
  state: DomainState
  error: string | null
  renewsAt: string | null
  autoRenew: boolean
}

/** The app's languages (the SDK's i18n LOCALES); this file imports nothing, so it names them itself. */
export type HostLocale = 'en' | 'de'

/** What the company is told about each state, in plain words, per language. */
export const STATE_LABEL: Record<HostLocale, Record<DomainState, string>> = {
  en: {
    charging: 'Paying',
    registering: 'Registering',
    configuring: 'Setting up DNS and email',
    active: 'Ready',
    failed: 'Failed',
  },
  de: {
    charging: 'Wird bezahlt',
    registering: 'Wird registriert',
    configuring: 'DNS und E-Mail werden eingerichtet',
    active: 'Bereit',
    failed: 'Fehlgeschlagen',
  },
}

// ── what a hostname shows (plan/domains-one-claim.md "The model") ─────────────────────────────────

export type Shows =
  | { kind: 'console' }
  | { kind: 'site' }
  | { kind: 'app'; app: string }
  | { kind: 'calls' }
  | { kind: 'nothing' }

/** What a person can point a host at (calls follows the console host; ee derives it). */
export type ShowsTarget = Exclude<Shows, { kind: 'calls' }>

export type TargetChange = {
  host: string
  /** What the host shows now. */
  shows: Shows
  /** What it showed before this change. */
  before: Shows
  /** The workload ee says it replaced on this host (POST /v1/domains `replaced`); null otherwise. */
  replaced: string | null
  /** The site or console moved here: the host that stopped showing it; null otherwise. */
  moved: string | null
  /** ee accepted the change but could not apply it yet. */
  reconcileError: string | null
  /** False when the host already showed the target (no ee call was made). */
  changed: boolean
  /** One plain sentence: "eigenenterprise.app now shows the app shop instead of the company website." */
  message: string
}

export type HttpsChange = {
  host: string
  httpsOnly: boolean
  /** False when the host already was set that way (no ee call was made). */
  changed: boolean
  reconcileError: string | null
  message: string
}

/**
 * A host's certificate as ee observes it: issued (a valid one is stored), failing
 * (no valid one; Caddy's last attempt failed), pending (no valid one yet, no failure
 * seen). lastError is Caddy's own text; nextRetryAt null = not known or not waiting.
 */
export type HostCertificate = {
  host: string
  state: 'issued' | 'pending' | 'failing'
  lastError: string | null
  nextRetryAt: string | null
  notAfter: string | null
}

/** Hosted on our cloud: the company's free address (plan/hosted-address.md H1/H5). */
export type HostedAddress = { mailDomain: string; siteHost: string }

// ── what domains.list answers ─────────────────────────────────────────────────────────────────────

export type RecordType = 'A' | 'AAAA' | 'CNAME' | 'TXT' | 'MX'

export type ExpectedRecord = {
  /** Lowercase FQDN without trailing dot. */
  name: string
  type: RecordType
  value: string
  /** MX only; when absent the priority is not compared. */
  priority?: number
  /** What the record is for: web, claim, calls, mail_<email purpose>. */
  purpose: string
}

export type ObservedStatus = 'ok' | 'missing' | 'wrong' | 'lookup_failed'

export type ObservedRecord = ExpectedRecord & {
  status: ObservedStatus
  /** What live DNS returned for (name, type), as display strings ("10 mx.example.com" for MX). */
  observed: string[]
  /** The resolver's error code (or message) when status is lookup_failed; otherwise null. */
  error: string | null
}

export type HostEmail = { sending: boolean; receiving: boolean }

export type HostView = {
  host: string
  shows: Shows
  /** Email rides along on the same name (A and MX don't clash); null = not a mail domain. */
  email: HostEmail | null
  records: ObservedRecord[]
  /** Managed box: the control plane's claim on this host (its `_ee-verify` TXT is in `records`); null = no claim. */
  claim: { verified: boolean } | null
  /** ee's certificate for the host; null when ee does not serve it. */
  certificate: HostCertificate | null
  /** HTTP redirects to HTTPS (true), or the host also answers unencrypted (false); null when ee does not serve it. */
  httpsOnly: boolean | null
}

export type DomainView = {
  /** The registrable domain (public suffix list). */
  name: string
  /**
   * Bought through eigenEnterprise (renewal at the control plane), the company's
   * own DNS, or the free hosted address (plan/hosted-address.md: the cloud writes its records).
   */
  source: 'bought' | 'connected' | 'hosted'
  /** Bought only: the control plane's state, its error, renewal date and switch; null for connected. */
  bought: Omit<BoughtDomain, 'name'> | null
  hosts: HostView[]
}

/** What an agent needs to pick a failure up (the core's AgentReport, the SDK's PageAgentReport). */
export type DomainsAgentReport = {
  attempted: string
  tool?: string
  input?: unknown
  code?: string
  details?: unknown
  cause?: string
  nextSteps: string[]
}

/**
 * One source of the view that could not be read (the control plane's bought
 * domains, ee's status, the mail domains): the rest is still listed, and this
 * says plainly what is missing — loud, but local. The one error shape plus its source.
 */
export type DomainsSourceError = { error: string; agent: DomainsAgentReport } & {
  source: 'bought' | 'server' | 'mail'
}

/**
 * The free `<slug>.eigenenterprise.app` (plan/hosted-address.md §1) and how far
 * it is in use. mail: unused (not a mail domain yet), verifying (added, Amazon
 * not done), ready (mail goes out). site: live (siteHost is the company
 * website), waiting (ee has not applied it yet), own_domain (the company
 * website is on a domain the owner connected — that always wins, H5).
 */
export type HostedAddressView = HostedAddress & {
  mail: 'unused' | 'verifying' | 'ready'
  site: 'live' | 'waiting' | 'own_domain'
}

export type DomainsList = {
  /** False when this copy runs without ee: no web hosts, only what the other stores know. */
  managed: boolean
  reason: string | null
  domains: DomainView[]
  /** The free hosted address; null when the company has none (self-hosted, adopted, or not under ee). */
  hosted: HostedAddressView | null
  /** The apps a hostname can show (ee's app workloads), for the "Shows" picker. */
  apps: string[]
  /** Sources that failed; empty when everything was read. */
  errors: DomainsSourceError[]
}

/** What `domains.use_hosted_address` answers (plan/hosted-address.md H4). */
export type HostedAddressUse = {
  mailDomain: string
  siteHost: string
  added: boolean
  mail: 'verifying' | 'ready'
  sender: string | null
  message: string
}

// ── how a hostname stands, for every page that shows one (Settings › Domains, the company website,
//    an app, Email): structure over domains.list's host view, no model. Isomorphic. ────────────────

/** The records a person has to add or change: missing or wrong (a failed lookup is not a fix). */
export function recordsToFix(records: readonly ObservedRecord[]): ObservedRecord[] {
  return records.filter((r) => r.status === 'missing' || r.status === 'wrong')
}

export type Tone = 'ok' | 'waiting' | 'failing'

/** The host-status words per language (this file imports nothing, so not a defineMessages catalog). */
const WORDS: Record<
  HostLocale,
  {
    dnsToFix: (n: number) => string
    dnsUnchecked: string
    claimWaiting: string
    certFailing: string
    certPending: string
    dnsOk: string
    live: string
    nothingNeeded: string
    toFix: (n: number) => string
    unchecked: (n: number) => string
    allOk: string
    console: string
    site: string
    app: (name: string) => string
    calls: string
    nothing: string
  }
> = {
  en: {
    dnsToFix: (n) => `DNS: ${n} to fix`,
    dnsUnchecked: 'DNS could not be checked',
    claimWaiting: 'Waiting for the TXT record',
    certFailing: 'Certificate failing',
    certPending: 'Certificate pending',
    dnsOk: 'DNS ok',
    live: 'Live',
    nothingNeeded: 'Nothing needed',
    toFix: (n) => `${n} to fix`,
    unchecked: (n) => `${n} could not be checked`,
    allOk: 'All ok',
    console: 'Console',
    site: 'Company website',
    app: (name) => `App ${name}`,
    calls: 'Calls',
    nothing: 'Nothing',
  },
  de: {
    dnsToFix: (n) => `DNS: ${n} zu beheben`,
    dnsUnchecked: 'DNS konnte nicht geprüft werden',
    claimWaiting: 'Wartet auf den TXT-Eintrag',
    certFailing: 'Zertifikat schlägt fehl',
    certPending: 'Zertifikat ausstehend',
    dnsOk: 'DNS ok',
    live: 'Live',
    nothingNeeded: 'Nichts nötig',
    toFix: (n) => `${n} zu beheben`,
    unchecked: (n) => `${n} nicht prüfbar`,
    allOk: 'Alles ok',
    console: 'Konsole',
    site: 'Firmen-Website',
    app: (name) => `App ${name}`,
    calls: 'Anrufe',
    nothing: 'Nichts',
  },
}

/** The host's state in the order it fails in practice: DNS → claim → certificate; the label in `locale`. */
export function hostReadiness(h: HostView, locale: HostLocale): { tone: Tone; label: string } {
  const w = WORDS[locale]
  const toFix = recordsToFix(h.records).length
  if (toFix > 0) return { tone: 'waiting', label: w.dnsToFix(toFix) }
  if (h.records.some((r) => r.status === 'lookup_failed')) return { tone: 'waiting', label: w.dnsUnchecked }
  if (h.claim && !h.claim.verified) return { tone: 'waiting', label: w.claimWaiting }
  if (h.certificate?.state === 'failing') return { tone: 'failing', label: w.certFailing }
  if (h.certificate?.state === 'pending') return { tone: 'waiting', label: w.certPending }
  return { tone: 'ok', label: h.shows.kind === 'nothing' ? w.dnsOk : w.live }
}

/** The DNS column: "All ok", "2 to fix", or the lookups that failed; in `locale`. */
export function dnsSummary(records: readonly ObservedRecord[], locale: HostLocale): { tone: Tone; label: string } {
  const w = WORDS[locale]
  if (records.length === 0) return { tone: 'ok', label: w.nothingNeeded }
  const toFix = recordsToFix(records).length
  if (toFix > 0) return { tone: 'waiting', label: w.toFix(toFix) }
  const failed = records.filter((r) => r.status === 'lookup_failed').length
  if (failed > 0) return { tone: 'waiting', label: w.unchecked(failed) }
  return { tone: 'ok', label: w.allOk }
}

/** In a picker or a cell: "Console", "Company website", "App shop", "Calls", "Nothing"; in `locale`. */
export function showsLabel(s: Shows, locale: HostLocale): string {
  const w = WORDS[locale]
  switch (s.kind) {
    case 'console':
      return w.console
    case 'site':
      return w.site
    case 'app':
      return w.app(s.app)
    case 'calls':
      return w.calls
    case 'nothing':
      return w.nothing
  }
}

/** A target as one form value: console, site, nothing, app:<name>. */
export function encodeShows(s: ShowsTarget): string {
  return s.kind === 'app' ? `app:${s.app}` : s.kind
}

/** The form value back as a target; null when it is none of them (the tool's schema checks the app name). */
export function decodeShows(value: string): ShowsTarget | null {
  if (value === 'console' || value === 'site' || value === 'nothing') return { kind: value }
  if (value.startsWith('app:') && value.length > 4) return { kind: 'app', app: value.slice(4) }
  return null
}

/** The picker's choices: the console, the company website, each app, nothing. */
export function targetChoices(apps: readonly string[]): ShowsTarget[] {
  return [
    { kind: 'console' },
    { kind: 'site' },
    ...apps.map((app) => ({ kind: 'app' as const, app })),
    { kind: 'nothing' },
  ]
}

/** A module page's address: the hostname, its readiness label, live or not. */
export type Address = { host: string; label: string; on: boolean }
