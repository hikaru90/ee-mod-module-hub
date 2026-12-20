import type { OfficialModuleContext } from './module'
import type {
  BoughtDomain,
  HostCertificate,
  HostedAddress,
  HttpsChange,
  Shows,
  ShowsTarget,
  TargetChange,
} from './published/domains/domains'
import type { ToolContext } from './tools'

/**
 * The company's server as an official module reaches it (wave 4a, plan/phase-module-repos.md, group
 * X "ee / substrate"): ee (its status, what each hostname shows, certificates; Caddy is ee's) and the
 * control plane's domains service. The core's module host injects both as `ctx.hosting` and
 * `ctx.registrar` (src/lib/module-host/official-sdk.ts); `hostingOf(ctx)` / `registrarOf(ctx)` read
 * them and fail loud where no host injected one. A module never talks to ee's socket or the control
 * plane itself: the host holds the socket, the per-box token and the one hostname-target rule
 * (`setTarget` & co. are the same functions the website's tools use).
 *
 * Imports only SDK types: vendorable as is.
 */

/** ee's status, as far as a module reads it (the core's EeStatus has more; the host proves it fits). */
export type HostingStatus = {
  settings: {
    consoleHost: string
    publicHost: string | null
    /** rtc.<console host> → livekit while calls run; null otherwise. */
    callsHost: string | null
  }
  /** The company's free address on our cloud; null = none. */
  hostedAddress: HostedAddress | null
  /** allowHttp: the host also answers unencrypted; absent = http redirects to https. */
  routes: Array<{ host: string; workload: string; allowHttp?: true }>
  certificates: HostCertificate[]
  /** Managed box: the domain claims with their TXT; null = not managed / nothing received yet. */
  claims: Array<{ host: string; verified: boolean; txtName: string; txtValue: string }> | null
  workloads: Array<{ name: string; tier: 'system' | 'module' | 'app' }>
}

/**
 * Which of the host's failures an error is (the host's own classes; a module bundle does not share
 * them, so the host classifies): `unavailable` = not running under ee; `server` = ee refused or
 * failed (`status` is its HTTP status); `target` = a plain sentence about a hostname change;
 * `registrar` = the control plane's domains service refused or failed. null for anything else.
 */
export type HostingFailure =
  | { kind: 'unavailable' }
  | { kind: 'server'; status: number }
  | { kind: 'target' }
  | { kind: 'registrar'; status: number }
  | null

export type ModuleHosting = {
  /** ee's status. Throws the host's `unavailable` failure where this copy runs without ee. */
  status(): Promise<HostingStatus>
  /** What ee serves on a host, read from its settings and routes. */
  showsOf(status: HostingStatus, host: string): Shows
  /** HTTPS only (true), HTTP as well (false), or null when ee does not serve the host. */
  httpsOnlyOf(status: HostingStatus, host: string): boolean | null
  /** Points a host at a target; the answer says what it showed before. `author` from requireHuman. */
  setTarget(i: { host: string; shows: ShowsTarget; author: string }): Promise<TargetChange>
  /** Takes a host off the server (the console and calls hosts are refused). */
  removeTarget(i: { host: string; author: string }): Promise<TargetChange>
  setHttpsOnly(i: { host: string; httpsOnly: boolean; author: string }): Promise<HttpsChange>
  /** Asks ee to try a host's certificate again now. */
  retryCertificate(host: string, author: string): Promise<{ host: string; reloaded: true }>
  /**
   * Tools that change the server are a human's own act (D11): returns the commit author for ee,
   * refuses anyone else (`permission_denied`) naming the page a person does it from.
   */
  requireHuman(ctx: ToolContext, tool: string, where?: string): string
  /** The host's `target` failure: a plain sentence the person reads (detail in `cause`). */
  targetError(message: string, options?: { cause?: unknown }): Error
  /** Which host failure an error is (see HostingFailure). */
  failureOf(err: unknown): HostingFailure
  /**
   * Appended (coreApi 1.9.0): eigenEnterprise's DataForSEO account, paid from the credit (see
   * HostedDataForSeo below). Optional because a core before 1.9.0 has none: read it with
   * `hostedDataForSeoOf(ctx)`, which fails loud there.
   */
  dataforseo?: HostedDataForSeo
}

/** The registrant form's prefill: what the core knows about the company and the person buying. */
export type RegistrantDefaults = {
  firstName: string
  lastName: string
  organization: string
  email: string
}

/** The signed-in person, as a page has them (`locals.user`). */
export type RegistrantPerson = {
  email: string
  name?: string | null
  firstName?: string | null
  lastName?: string | null
}

/** Domains bought through eigenEnterprise (the control plane's domains API, a per-box token). */
export type ModuleRegistrar = {
  /** Whether this box buys domains through eigenEnterprise; throws on a partial configuration. */
  configured(): Promise<boolean>
  /** The domains bought; [] where this box cannot buy (not configured). */
  bought(): Promise<BoughtDomain[]>
  /** The registrant form's prefill for this person. */
  registrantDefaults(person: RegistrantPerson): Promise<RegistrantDefaults>
}

/** What the host adds to a module's context for these services. */
export type WithHosting = { hosting: ModuleHosting; registrar: ModuleRegistrar }

/** The hosting service of this module's context; throws when the host injected none. */
export function hostingOf(ctx: OfficialModuleContext): ModuleHosting {
  const hosting = (ctx as OfficialModuleContext & Partial<WithHosting>).hosting
  if (!hosting)
    throw new Error(`module ${ctx.moduleId}: its context has no hosting service (the core's module host injects ctx.hosting)`)
  return hosting
}

/** The registrar service of this module's context; throws when the host injected none. */
export function registrarOf(ctx: OfficialModuleContext): ModuleRegistrar {
  const registrar = (ctx as OfficialModuleContext & Partial<WithHosting>).registrar
  if (!registrar)
    throw new Error(`module ${ctx.moduleId}: its context has no registrar service (the core's module host injects ctx.registrar)`)
  return registrar
}

// ── appended (website on the SDK): ee's app, source and secret calls; the target rule with a
// module's own ee; app usage; the app's database pools. `serverOf(ctx)` reads `ctx.server`. ────────

/** ee's AppContract (ee/src/spec.ts), as it travels over the control API. */
export type EeAppContract = {
  runtime: 'node' | 'static'
  node?: string
  build: string[][]
  start?: string[]
  preStart: string[][]
  staticDir?: string
  health: string
  portEnv?: string
  services: string[]
  capabilities: string[]
}

/** What eigen provides (ee's CATALOG, D16). */
export type EeCatalog = {
  runtimes: { node: string[]; static: string[] }
  services: string[]
  capabilities: string[]
}

/** ee's answer for the repo's own ee.json at a pinned rev. */
export type EeRepoContract = {
  present: boolean
  contract: EeAppContract | null
  /** Catalog entries the ee.json needs and eigen lacks. */
  gap: string[] | null
  error: string | null
}

/** ee's bounded listing of a mirror at a rev (GET /v1/sources/tree). */
export type EeSourceTree = {
  entries: Array<{ path: string; type: 'blob' | 'tree'; size: number | null }>
  truncated: boolean
}

/** One text file from a mirror at a rev (GET /v1/sources/file). */
export type EeSourceFile = { path: string; size: number; content: string }

/** The files at a rev holding any of the searched texts, with which ones: the core's SourceGrep (appended, coreApi 1.1). */
export type EeSourceGrep = { files: Array<{ path: string; matches: string[] }> }

/** A git identity for a commit ee makes: the core's GitPerson (appended, coreApi 1.1). */
export type EeGitPerson = { name: string; email: string }

/** Can ee push to the branch? `denied`: the credential lacks write access. The core's SourceWriteCheck (appended, coreApi 1.1). */
export type EeSourceWriteCheck = { ok: boolean; message: string | null; denied: boolean }

/**
 * ee's problem types for a source commit (appended, coreApi 1.1): an `EeFailure` of kind `server`
 * carries one of these as `type`. stale = the branch moved since the fetch; syntax = a changed file
 * does not parse; pushDenied = the credential has no write access (read-only deploy key, App without
 * contents:write); pushRefused = the remote's own rule (a protected branch); pushRejected = not a
 * fast-forward; pushFailed = anything else; invalid = a malformed change.
 */
export const SOURCE_PROBLEM = {
  stale: 'urn:ee:source_stale',
  syntax: 'urn:ee:source_syntax',
  pushDenied: 'urn:ee:push_denied',
  pushRefused: 'urn:ee:push_refused',
  pushRejected: 'urn:ee:push_rejected',
  pushFailed: 'urn:ee:push_failed',
  invalid: 'urn:ee:source_invalid',
} as const

export type EeEvent = {
  id: string
  time: string
  type: string
  workload: string | null
  message: string
  data: Record<string, unknown>
}

export type EeDeployStage = 'fetching' | 'building' | 'starting' | 'health' | 'live' | 'failed'

/** ee's record of one deploy attempt (ee/src/deploys.ts). */
export type EeDeploy = {
  id: string
  workload: string
  release: string | null
  status: 'running' | 'live' | 'failed'
  stage: EeDeployStage
  stages: Array<{ stage: EeDeployStage; at: string }>
  startedAt: string
  endedAt: string | null
  /** The plain one-line cause ee recorded. */
  error: string | null
}

export type EeChangeResult = { rev: string; reconcileError: string | null }

/** POST /v1/domains: the change, plus the workload the host showed before (null: it showed nothing else). */
export type EeDomainSetResult = EeChangeResult & { replaced: string | null }

/** ee's whole status as the website reads it (the core's EeStatus; official-sdk.ts proves they are equal). */
export type EeStatusView = {
  appliedRev: string | null
  desiredRev: string
  lastReconcileError: string | null
  settings: {
    consoleHost: string
    publicHost: string | null
    acmeEmail: string | null
    callsHost: string | null
  }
  hostedAddress: HostedAddress | null
  routes: Array<{ host: string; workload: string; allowPaths?: string[]; allowHttp?: true }>
  certificates: HostCertificate[]
  claims: Array<{ host: string; verified: boolean; txtName: string; txtValue: string }> | null
  workloads: Array<{
    name: string
    tier: 'system' | 'module' | 'app'
    source: { kind: 'release' } | { kind: 'git'; mirror: string; ref: string; rev: string }
    deploy: { auto: boolean }
    contract: EeAppContract | null
    secrets: string[]
    declaredSecrets: string[]
    live: { release: string; slot?: string } | null
    lastError: string | null
  }>
  events: Array<{ id: string; time: string; type: string; workload: string | null; message: string }>
}

/** ee's backup status (no secret, never the key): the core's BackupStatus. */
export type EeBackupStatus = {
  configured: boolean
  target: {
    endpoint: string
    region: string
    bucket: string
    prefix: string
    addressing: 'path' | 'virtual'
    accessKeyId: string
    hasSecret: true
  } | null
  schedule: { hour: number; minute: number } | null
  retentionDays: number | null
  configuredAt: string | null
  keyCreatedAt: string | null
  health:
    | { state: 'unconfigured' }
    | { state: 'ok'; lastSuccessAt: string }
    | { state: 'running'; since: string }
    | { state: 'failed'; at: string; error: string }
    | { state: 'missing'; lastSuccessAt: string | null; message: string }
  runs: Array<{
    id: string
    trigger: 'scheduled' | 'manual'
    author: string
    status: 'running' | 'succeeded' | 'failed'
    startedAt: string
    endedAt: string | null
    durationMs: number | null
    snapshotId: string | null
    bytesUploaded: number | null
    snapshotSize: number | null
    blobsUploaded: number | null
    blobsTotal: number | null
    pruned: { snapshots: number; blobs: number } | null
    error: string | null
  }>
}

/** A usage metric ee could not read arrives as `{ available: false, reason }`, never as zero. */
export type EeUsageMetric = { available: true; bytes: number } | { available: false; reason: string }

/** Per-app resource usage from ee (GET /v1/usage/<workload>): the core's AppUsage. */
export type EeAppUsage = {
  workload: string
  unit: string | null
  state: string | null
  /** When the unit last started; the network counters count from here. */
  since: string | null
  memory: { current: EeUsageMetric; peak: EeUsageMetric }
  network: { ingress: EeUsageMetric; egress: EeUsageMetric }
  readAt: string
}

/**
 * ee's control API calls a module makes (the core's EeClient methods of these names; official-sdk.ts
 * proves the client fits). A module keeps this as its seam: its tests give a fake.
 */
export type ModuleEe = {
  status(): Promise<EeStatusView>
  addDomain(i: { host: string; workload: string; role: 'console' | 'public' | 'app'; author: string }): Promise<EeDomainSetResult>
  removeDomain(i: { host: string; author: string }): Promise<EeChangeResult>
  fetchSource(i: { name: string; url: string; ref: string; token?: string; deployKeyId?: string }): Promise<{ mirror: string; ref: string; rev: string }>
  createDeployKey(i: { repo: string; author: string }): Promise<{ keyId: string; publicKey: string }>
  checkDeployKey(
    keyId: string,
    i: { repo: string },
  ): Promise<{ ok: true; branches: string[] } | { ok: false; error: 'not_accepted'; detail: string }>
  deleteDeployKey(keyId: string, i: { author: string }): Promise<{ ok: true }>
  createApp(i: {
    name: string
    source: { kind: 'git'; mirror: string; ref: string; rev: string }
    env: Record<string, string>
    secrets: string[]
    deploy: { auto: boolean }
    contract?: EeAppContract
    author: string
  }): Promise<EeChangeResult>
  catalog(): Promise<EeCatalog>
  sourceContract(i: { name: string; rev: string }): Promise<EeRepoContract>
  sourceTree(i: { name: string; rev: string; depth: number }): Promise<EeSourceTree>
  /** `max`: bytes, up to 524288 (appended, coreApi 1.1); 64 KB when absent. */
  sourceFile(i: { name: string; rev: string; path: string; max?: number }): Promise<EeSourceFile>
  events(workload: string): Promise<{ workload: string; events: EeEvent[] }>
  logs(workload: string): Promise<{ workload: string; lines: string[] }>
  deploys(workload: string): Promise<{ workload: string; deploys: EeDeploy[] }>
  deployLog(id: string): Promise<{ deploy: EeDeploy; lines: string[] }>
  sourceFiles(i: { name: string; rev: string }): Promise<{ files: string[]; truncated: boolean }>
  deploy(i: { workload: string; rev: string; author: string }): Promise<EeChangeResult>
  removeApp(i: { name: string; author: string }): Promise<EeChangeResult>
  backups(): Promise<EeBackupStatus>
  setSecret(i: { workload: string; name: string; value: string; author: string }): Promise<{ ok: true; reconcileError: string | null }>
  revealSecret(i: { workload: string; name: string; author: string }): Promise<{ value: string }>
  deleteSecret(i: { workload: string; name: string; author: string }): Promise<{ ok: true; reconcileError: string | null }>
  // ── appended (coreApi 1.1): commit to an app's repo (SEO "Apply") ──
  /** Exact, case-sensitive search of the mirror at a rev (git grep -F): 1..10 one-line texts, at most 20 files, most matches first. */
  grepSource(i: { name: string; rev: string; texts: string[] }): Promise<EeSourceGrep>
  /**
   * Commit `files` onto `base` in the mirror and push it to `ref`, never forced, with the credential a
   * fetch uses (deploy key or token). Refusals carry a SOURCE_PROBLEM type.
   */
  commitSource(i: {
    name: string
    url: string
    ref: string
    token?: string
    deployKeyId?: string
    base: string
    files: Array<{ path: string; content: string }>
    message: string
    author: EeGitPerson
    coAuthor?: EeGitPerson
  }): Promise<{ commit: string }>
  /** A dry-run push of the mirror's head of `ref` to `ref`. */
  checkSourceWrite(i: { name: string; url: string; ref: string; token?: string; deployKeyId?: string }): Promise<EeSourceWriteCheck>
}

/** The ee calls the hostname-target rule makes; a module passes its own (the host's ee, or a test's fake). */
export type TargetsEe = Pick<ModuleEe, 'status' | 'addDomain' | 'removeDomain'>

/** One of the app's database pools now (the core's PoolStats). */
export type ServerPoolStats = { pool: string; size: number; inUse: number; waiting: number }

/**
 * ee failures as a module reads them (the host's classes are not shared with a module bundle):
 * `unavailable` = not running under ee; `server` = ee answered `status` with its problem `type` and body.
 */
export type EeFailure =
  | { kind: 'unavailable'; message: string }
  | { kind: 'server'; status: number; type: string | null; body: unknown; message: string }
  | null

export type ModuleServer = {
  /** The box's ee (the control socket, made at the first call). */
  ee(): ModuleEe
  /** Per-app usage (memory, network) from ee. */
  usage(workload: string): Promise<EeAppUsage>
  /** Which ee failure an error is (see EeFailure); null for anything else. */
  eeFailureOf(err: unknown): EeFailure
  /** The hostname-target rule (src/lib/server/domains/targets.ts): what changes, before anything does; throws the host's `target` failure. */
  planTarget(status: Pick<EeStatusView, 'settings' | 'routes'>, host: string, shows: ShowsTarget): { before: Shows; moved: string | null }
  /** The rule's setTarget, over the module's ee. */
  setTarget(ee: TargetsEe, i: { host: string; shows: ShowsTarget; author: string }): Promise<TargetChange>
  /** The rule's removeTarget over the module's ee; `expect` refuses a host that shows something else. */
  removeTarget(ee: TargetsEe, i: { host: string; author: string; expect?: Shows }): Promise<TargetChange>
  /** ee's status, its failures in the rule's plain sentences. */
  readStatus(ee: Pick<ModuleEe, 'status'>): Promise<EeStatusView>
  /** "the console", "the company website", "the app shop", … */
  describeShows(s: Shows): string
  sameShows(a: Shows, b: Shows): boolean
  /** The app's database pools now (request and background). */
  pools(): Promise<ServerPoolStats[]>
  /** The configured console origin as set (env ORIGIN, read at call time); undefined when unset. */
  consoleOrigin(): string | undefined
}

export type WithServer = { server: ModuleServer }

/** The server service of this module's context; throws when the host injected none. */
export function serverOf(ctx: OfficialModuleContext): ModuleServer {
  const server = (ctx as OfficialModuleContext & Partial<WithServer>).server
  if (!server) throw new Error(`module ${ctx.moduleId}: its context has no server service (the core's module host injects ctx.server)`)
  return server
}

// ── drive on the SDK (appended): app previews on ee (plan/phase-drive-app-preview.md) ───────────
export type PreviewState = 'installing' | 'starting' | 'running' | 'failed' | 'stopped'

/** One app preview as ee has it (the core's ee client `PreviewView`). */
export type PreviewView = {
  /** pv + 12 hex: sha256 of the Drive folder id (the kernel computes it, ee validates it). */
  id: string
  /** For "Another app is running: <name>". */
  folderName: string
  state: PreviewState
  /** <id>.preview.<console host> */
  host: string
  /** https://<host>/ */
  url: string
  /** null until ee has read package.json. */
  script: 'dev' | 'start' | null
  startedAt: string
  lastSeenAt: string
  /** Why it failed or stopped (e.g. "idle for 30 minutes", "add a lockfile …"). */
  error: string | null
  /** The last 200 lines: install + dev server output. */
  log: string[]
}

/** ee's problem type when another preview is active (409, with `running`). */
export const PREVIEW_BUSY = 'urn:ee:preview_busy'

/** Which ee failure an error of the previews service is: no ee, another preview busy, or ee's own refusal. */
export type PreviewFailure =
  | { kind: 'unavailable' }
  | { kind: 'busy'; running: PreviewView }
  | { kind: 'server'; status: number; message: string }
  | null

/** ee's app previews (the core's ee client; the box's control socket, made at the first call). */
export type ModulePreviews = {
  startPreview(i: { id: string; tarball: string; sha256: string; folderName: string; author: string }): Promise<{ preview: PreviewView }>
  previews(): Promise<{ previews: PreviewView[] }>
  /** One preview; a `server` failure with status 404 when ee doesn't know the id. */
  preview(id: string): Promise<{ preview: PreviewView }>
  /** Someone has the preview open: resets its idle clock. */
  previewSeen(id: string): Promise<{ preview: PreviewView }>
  /** Stops the preview and removes its files (state `stopped`). */
  stopPreview(id: string, i: { author: string }): Promise<{ preview: PreviewView }>
  failureOf(err: unknown): PreviewFailure
}

/** What the host adds to a module's context for app previews. */
export type WithPreviews = { previews: ModulePreviews }

/** The app previews of this module's context; throws when the host injected none. */
export function previewsOf(ctx: OfficialModuleContext): ModulePreviews {
  const previews = (ctx as OfficialModuleContext & Partial<WithPreviews>).previews
  if (!previews) throw new Error(`module ${ctx.moduleId}: its context has no app previews (the core's module host injects ctx.previews)`)
  return previews
}

// ── appended (coreApi 1.9.0): eigenEnterprise's DataForSEO account, paid from the credit ─────────
// (plan/phase-seo-modules.md §3.3, decision S8). A hosted company sends its DataForSEO requests
// through eigenEnterprise Cloud, which holds one DataForSEO account and charges each request to the
// company's prepaid credit at DataForSEO's price + the AI markup. The host makes the call with the
// box's own token (the module never sees it) and keeps the fresh credit statement each answer brings.

/**
 * Why the Cloud (or the host) refused: `not_hosted` = this server has no hosting connection
 * (self-hosted: the company's own DataForSEO login is the only way); `unauthorized` = the Cloud did
 * not accept the box's token; `bad_request` / `path_not_allowed` = the request is malformed or not
 * one the Cloud passes on; `not_included` = the plan has no SEO; `out_of_credit` / `payment_due` =
 * the credit is used up / an invoice is unpaid; `not_configured` / `no_rate` = the Cloud has no
 * DataForSEO account / no exchange rate today; `upstream` = DataForSEO did not answer.
 */
export const HOSTED_DATAFORSEO_REFUSALS = [
  'not_hosted',
  'unauthorized',
  'bad_request',
  'path_not_allowed',
  'not_included',
  'out_of_credit',
  'payment_due',
  'not_configured',
  'no_rate',
  'upstream',
] as const
export type HostedDataForSeoCode = (typeof HOSTED_DATAFORSEO_REFUSALS)[number]

/** Whether this company can use eigenEnterprise's DataForSEO account now, and its price. */
export type HostedDataForSeoAvailability =
  /** `markup`: the factor on DataForSEO's USD price (1.2 = +20 %); `usdToEur`: today's ECB rate. Charged = cost × markup × usdToEur. */
  | { ok: true; markup: number; usdToEur: number }
  /** `reason`: the plain English sentence people see (a module may word its own by `code`). */
  | { ok: false; code: HostedDataForSeoCode; reason: string }

/** One DataForSEO request: `path` as on DataForSEO's API (the Cloud passes only its allowed list on). */
export type HostedDataForSeoRequest = { method: 'GET' | 'POST'; path: string; body?: unknown }

/** DataForSEO's answer as it sent it (`status`, `envelope`), its cost in USD and what the credit was charged in EUR. */
export type HostedDataForSeoAnswer = { status: number; envelope: unknown; costUsd: number; chargedEur: number }

export type HostedDataForSeo = {
  /** Asks the Cloud (no charge). Self-hosted: `{ ok: false, code: 'not_hosted' }`. Throws when the Cloud cannot be reached or answers out of contract. */
  available(): Promise<HostedDataForSeoAvailability>
  /**
   * Sends one request through the Cloud; paid from the credit. A refusal throws a
   * `HostedDataForSeoRefusal` (read it with `hostedDataForSeoRefusalOf(err)`); a Cloud that cannot be
   * reached or answers out of contract throws a plain Error. Live calls can take up to two minutes.
   */
  send(req: HostedDataForSeoRequest): Promise<HostedDataForSeoAnswer>
}

/** The refusal `send` throws (the host throws this class; read it across bundles with `hostedDataForSeoRefusalOf`). */
export class HostedDataForSeoRefusal extends Error {
  constructor(
    readonly code: HostedDataForSeoCode,
    message: string,
  ) {
    super(message)
    this.name = 'HostedDataForSeoRefusal'
  }
}

/**
 * The refusal an error is, else null. By shape, not `instanceof`: a module bundle's vendored copy of
 * the class is not the host's.
 */
export function hostedDataForSeoRefusalOf(err: unknown): { code: HostedDataForSeoCode; reason: string } | null {
  if (!(err instanceof Error) || err.name !== 'HostedDataForSeoRefusal') return null
  const code = (err as Error & { code?: unknown }).code
  return (HOSTED_DATAFORSEO_REFUSALS as readonly unknown[]).includes(code) ? { code: code as HostedDataForSeoCode, reason: err.message } : null
}

/**
 * eigenEnterprise's DataForSEO account (`ctx.hosting.dataforseo`); throws when the host injected none
 * (a core before coreApi 1.9.0: require ^1.9.0 in release.json).
 */
export function hostedDataForSeoOf(ctx: OfficialModuleContext): HostedDataForSeo {
  const hosting = (ctx as OfficialModuleContext & Partial<WithHosting>).hosting
  const dataforseo = hosting?.dataforseo
  if (!dataforseo)
    throw new Error(`module ${ctx.moduleId}: its context has no hosted DataForSEO (the core's module host injects ctx.hosting.dataforseo from coreApi 1.9.0)`)
  return dataforseo
}
