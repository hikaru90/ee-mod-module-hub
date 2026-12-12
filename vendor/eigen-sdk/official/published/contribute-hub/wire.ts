// Published by the contribute-hub module (plan/phase-module-repos.md R5): the wire between an install
// and the central Contribute board (plan/contribute-phone-home.md §3–§4) and the types of the hub's
// ports. Imports nothing; the SDK carries a byte copy in contracts/sdk/official/published/contribute-hub/
// (published.spec) and builds the strict schemas and the request signature on it
// (contracts/sdk/official/contribute-wire.ts). Version 1.

/** The board's vocabulary; keys are the DB check-constraint values (migration 0121). */
export const CONTRIBUTION_KINDS = ['idea', 'bug', 'polish'] as const
export type ContributionKind = (typeof CONTRIBUTION_KINDS)[number]

export const CONTRIBUTION_AREAS = [
  'dashboard',
  'assistant',
  'messages',
  'website',
  'email',
  'brand',
  'memory',
  'drive',
  'settings',
  'contribute',
  'everywhere',
] as const
export type ContributionArea = (typeof CONTRIBUTION_AREAS)[number]

/** requested → in_progress → shipped; declined takes it off the board (any status restores it). */
export const CONTRIBUTION_STATUSES = ['requested', 'in_progress', 'shipped', 'declined'] as const
export type ContributionStatus = (typeof CONTRIBUTION_STATUSES)[number]

/** Open = still to be done: the judge compares new drafts against these. */
export const OPEN_STATUSES: readonly ContributionStatus[] = ['requested', 'in_progress']

/** Request paths on the hub (all under its origin). */
export const HUB_PATHS = {
  register: '/api/hub/register',
  contribution: (remoteId: string) => `/api/hub/contributions/${remoteId}`,
  install: (installId: string) => `/api/hub/installs/${installId}`,
} as const

export const HUB_HEADERS = {
  install: 'x-ee-install',
  timestamp: 'x-ee-timestamp',
  signature: 'x-ee-signature',
} as const

/** A signed request older or newer than this is refused (replay window). */
export const HUB_MAX_SKEW_MS = 5 * 60 * 1000

/**
 * One shared proposal as the owner (and the owner's agent) reads it: what one install shared — no
 * author, no votes per person, no company, only a random install id.
 */
export type HubProposalDto = {
  /** The random id the install made for itself (derived from nothing). */
  installId: string
  /** The install's own contribution id (links back only for that install). */
  remoteId: string
  /** The install's LLM rewrite of the title: English, PII-free. */
  summary: string
  /** BCP-47 tag of the original title's language. */
  language: string
  kind: ContributionKind
  area: ContributionArea
  status: ContributionStatus
  /** Net votes on that install's board. */
  score: number
  appVersion: string
  createdDay: string
  shippedDay: string | null
  updatedAt: string
  receivedAt: string
}

/**
 * Port `contribute-hub.board`: what every install shared, for the "All installs" tab on /contribute
 * and `allInstalls` of contribute.list. The module is off everywhere but the central board's install,
 * so there the port is unavailable (port_unavailable): this install is not the central board.
 */
export type ContributeHubBoard = {
  /** The shared proposals in these statuses (the same read as contribute_hub.list). */
  list(statuses: readonly ContributionStatus[]): Promise<HubProposalDto[]>
}

/** A signed request of an install, as a hub endpoint received it (the raw body: the signature covers it). */
export type HubInstallRequest = { method: string; path: string; headers: Headers; body: string }

/** The install, or the board's refusal (401 unknown / bad or stale signature / replay, 403 revoked, 429 over the hourly limit). */
export type HubInstallAuthResult = { ok: true; installId: string } | { ok: false; status: number; code: string; message: string }

/**
 * Port `contribute-hub.install-auth`: the board's check of an install's signed request — the one
 * identity per install every makers' hub uses (trace-hub, connect-hub, the module hub), its replay
 * guard and rate limit included. A refusal is answered as is (status, code, message).
 */
export type HubInstallAuth = {
  authenticate(req: HubInstallRequest): Promise<HubInstallAuthResult>
}

/**
 * Port `contribute-hub.installs`: the installs the board knows, for the other makers' hubs that list
 * per install (the module hub hides the modules of revoked and unknown installs).
 */
export type HubInstallDirectory = {
  /** The ids of the registered installs that are not revoked. */
  activeInstallIds(): Promise<string[]>
}
