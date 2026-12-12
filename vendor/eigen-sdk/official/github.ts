import type { OfficialModuleContext } from './module'

/**
 * GitHub for official modules (plan/module-repos-inventory.md §2 "ee/substrate/infra": the GitHub
 * client is shared by repos, website and module-hub → one SDK service). The core's module host
 * injects it as `ctx.github` (src/lib/module-host/official-sdk.ts); `githubOf(ctx)` reads it and
 * fails loud where no host injected one.
 *
 *  - `tokenClient(options)`: the read-only REST client for a fine-grained personal access token (the
 *    core's src/lib/server/github/token.ts). The host supplies `fetch` and the API/codeload origins
 *    (its test seams), the module the token and its limits.
 *  - `readTarGz` / `sweepTarballs`: the streaming commit-tarball reader and the temp-file sweeper
 *    (src/lib/server/github/tar.ts, token.ts). Host services, not copies: the reader needs fflate,
 *    which the SDK does not carry.
 *
 * Imports no runtime code (the barrel reaches island bundles), so git's blob hash stays with the
 * module (node:crypto, server side).
 *
 * The client types below are structurally the core's (src/lib/server/github/token-client.ts);
 * official-sdk.ts proves at compile time that they are equal.
 */

export type Conditional<T> =
  | { notModified: true; etag: string }
  | { notModified: false; etag: string | null; data: T }

export type RateBudget = {
  remaining: number
  limit: number
  resetAt: Date
}

/** What the live check on paste learns (GET /user + response headers). */
export type TokenIdentity = {
  /** GitHub login of the token's user. */
  login: string
  /** From GitHub's token-expiration response header; null = no expiry set. */
  expiresAt: Date | null
  /** True when GitHub reports classic OAuth scopes: such tokens are refused. */
  classic: boolean
  budget: RateBudget
}

export type TokenRepo = {
  /** GitHub's numeric repo id (stable across renames). */
  id: number
  fullName: string
  owner: string
  name: string
  private: boolean
  archived: boolean
  defaultBranch: string
  description: string | null
  htmlUrl: string
  pushedAt: Date | null
}

export type TokenBranch = { name: string; headSha: string }

export type TokenCommit = {
  sha: string
  /** First line of the message. */
  subject: string
  authorName: string
  authorLogin: string | null
  date: Date
  htmlUrl: string
}

export type TokenCompare = { aheadBy: number; behindBy: number }

export type TokenPull = {
  number: number
  title: string
  state: 'open' | 'closed'
  merged: boolean
  draft: boolean
  authorLogin: string | null
  headRef: string
  baseRef: string
  labels: string[]
  requestedReviewers: string[]
  body: string | null
  createdAt: Date
  updatedAt: Date
  closedAt: Date | null
  mergedAt: Date | null
  htmlUrl: string
}

/**
 * Git file mode as GitHub reports it: regular file, executable, symlink or
 * submodule. How each mode is treated (copy, list as skipped) is the sync's
 * decision, not the client's.
 */
export type TokenTreeMode = '100644' | '100755' | '120000' | '160000'

export type TokenTreeEntry = {
  path: string
  mode: TokenTreeMode
  sha: string
  /** Blob size in bytes; null for submodule entries (`mode: '160000'`). */
  size: number | null
}

export type TokenTree = {
  /** File, executable, symlink and submodule entries; directories are dropped. */
  entries: TokenTreeEntry[]
  /** GitHub cut the recursive tree short. */
  truncated: boolean
}

export type GitHubTokenErrorKind =
  /** 401: the token is wrong, revoked or expired. */
  | 'unauthorized'
  /** 403/404 on a repo the token used to see. */
  | 'no_access'
  /**
   * 403 on a request the token sees the repo for, but whose permission it
   * lacks (`permission` says which). GitHub still serves public repos' data,
   * so this shows up on private repos.
   */
  | 'missing_permission'
  /** Primary or secondary rate limit; `resumeAt` says when. */
  | 'rate_limited'
  /** Timeout, network failure, 5xx. */
  | 'unavailable'
  /** A non-GET method was attempted (a bug, never sent). */
  | 'write_refused'
  /** A tarball download went past the configured size cap and was aborted. */
  | 'too_large'

/** Repository permissions of a fine-grained token that our reads need. */
export type TokenPermission = 'metadata' | 'contents' | 'pull_requests'

export type GitHubTokenError = Error & {
  readonly kind: GitHubTokenErrorKind
  readonly status: number | null
  readonly path: string
  readonly resumeAt: Date | null
  /** The permission the failed request needs (set for `missing_permission`). */
  readonly permission: TokenPermission | null
}

export type GitHubTokenClient = {
  identity(): Promise<TokenIdentity>
  /** Repos the token can see (GET /user/repos, all pages). */
  repos(): Promise<TokenRepo[]>
  repo(fullName: string, etag: string | null): Promise<Conditional<TokenRepo>>
  branches(fullName: string, etag: string | null): Promise<Conditional<TokenBranch[]>>
  /** Commits reachable from `branch` since `since`, newest first, at most `limit`. */
  commits(fullName: string, branch: string, since: Date, limit: number): Promise<TokenCommit[]>
  compare(fullName: string, base: string, head: string): Promise<TokenCompare>
  /** All states, sorted by updated desc; stops at the first one updated before `updatedSince`. */
  pulls(fullName: string, updatedSince: Date, etag: string | null): Promise<Conditional<TokenPull[]>>
  /**
   * Every open pull request (GET /pulls?state=open, all pages), however long
   * ago it was updated. The ETag comes back only when it all fit on one page.
   */
  openPulls(fullName: string, etag: string | null): Promise<Conditional<TokenPull[]>>
  tree(fullName: string, commitSha: string): Promise<TokenTree>
  /** A blob's bytes decoded as UTF-8 (legacy Markdown-only sync path). */
  blobText(fullName: string, blobSha: string): Promise<string>
  /** A blob's unmodified bytes (GET /git/blobs/{sha}). */
  blobBytes(fullName: string, blobSha: string): Promise<Uint8Array>
  /**
   * Streams a commit archive to a new temporary file under the configured
   * Drive storage temp directory and returns its path. The caller removes it.
   * The codeload redirect is part of this one logical request. The download
   * is bounded by the configured `tarballTimeoutMs` and `tarballMaxBytes`
   * (over the cap: `too_large`); a failure leaves no file behind.
   */
  tarball(fullName: string, commitSha: string): Promise<string>
  /**
   * The permissions the sync needs that the token lacks on this repo (one
   * small read each: metadata, contents, pull requests). Throws `no_access`
   * when the token can't see the repo at all.
   */
  checkAccess(fullName: string): Promise<TokenPermission[]>
  /** The budget seen on the last response; null before the first call. */
  lastBudget(): RateBudget | null
}

/** What `want` is shown for each regular file of a tarball before its bytes are read. */
export type TarHeader = { path: string; size: number; mode: number }

/** A regular file from a tarball, with the archive's own path spelling (the top folder included). */
export type TarEntry = {
  path: string
  /** Permission bits as a number, e.g. `0o644`. */
  mode: number
  bytes: Uint8Array
}

/** What a module chooses for one token client; the host adds fetch and the GitHub origins. */
export type GitHubTokenClientOptions = {
  token: string
  /** Every api.github.com request, including the tarball's redirecting one. */
  timeoutMs: number
  /** The temp directory `tarball` streams archives into. */
  tarballDir: string
  /** The whole codeload download (response and stream) must finish within this. */
  tarballTimeoutMs: number
  /** A download past this many bytes is aborted (`too_large`) and its partial file removed. */
  tarballMaxBytes: number
}

export type ModuleGitHub = {
  /** A read-only client for a fine-grained token (GET only, conditional requests, paging caps). */
  tokenClient(options: GitHubTokenClientOptions): GitHubTokenClient
  /**
   * Iterates a `.tar.gz` on disk: `want` sees each regular file's header first, only wanted files
   * are read and yielded. The generator's normal end means the archive and its gzip trailer checked out.
   */
  readTarGz(filePath: string, opts: { want: (h: TarHeader) => boolean }): AsyncIterable<TarEntry>
  /** Removes tarball temp files under `dir` older than `olderThanMs`; returns the removed paths. */
  sweepTarballs(dir: string, olderThanMs: number, now: Date): Promise<string[]>
  /** Appended (website on the SDK): the company's GitHub App (read with `githubAppOf(ctx)`). */
  app?: ModuleGitHubApp
}

export type WithGitHub = { github: ModuleGitHub }

/** The GitHub service of this module's context; throws when the host injected none. */
export function githubOf(ctx: OfficialModuleContext): ModuleGitHub {
  const github = (ctx as OfficialModuleContext & Partial<WithGitHub>).github
  if (!github) throw new Error(`module ${ctx.moduleId}: its context has no github service (the core's module host injects ctx.github)`)
  return github
}

// ── appended (website on the SDK): the company's GitHub App ─────────────────────────────────────

/** The sealed credentials of the company's GitHub App (the core's GitHubCredentials). */
export type GitHubAppCredentials = {
  privateKeyPem: string
  webhookSecret: string
  clientSecret: string
}

/** The manifest flow's one-time code, exchanged for the new app (GitHub's answer, snake case). */
export type GitHubManifestConversion = {
  id: number
  slug: string
  client_id: string
  html_url: string
  pem: string
  webhook_secret: string
  client_secret: string
}

/** A repository as GitHub's REST API answers it (the core's Repo). */
export type GitHubAppRepo = {
  id: number
  full_name: string
  default_branch: string
  private: boolean
  clone_url: string
  html_url: string
}

export type GitHubLastCommit = { sha: string; message: string; date: string | null }

/**
 * The slice of GitHub's REST API the GitHub App flow needs (the core's GitHubApi): every non-2xx is a
 * loud error `apiFailureOf` reads. `token` null = unauthenticated (public data only).
 */
export type GitHubAppApi = {
  convertManifest(code: string): Promise<GitHubManifestConversion>
  installationToken(appId: number, privateKeyPem: string, installationId: number): Promise<string>
  installation(appId: number, privateKeyPem: string, installationId: number): Promise<{ id: number; account: { login: string } }>
  installationRepos(token: string): Promise<GitHubAppRepo[]>
  repo(owner: string, name: string, token: string | null): Promise<GitHubAppRepo>
  branches(owner: string, name: string, token: string | null): Promise<string[]>
  lastCommit(owner: string, name: string, branch: string, token: string | null): Promise<GitHubLastCommit>
}

/** A GitHub API failure, read structurally (the host's GitHubApiError is not shared with a module bundle). */
export type GitHubApiFailure = {
  status: number
  path: string
  githubMessage: string
  rateLimited: boolean
  rateLimitReset: Date | null
}

export type ModuleGitHubApp = {
  /** A REST client for the App flow (the host's fetch). */
  api(): GitHubAppApi
  /** The GitHub API failure an error is, or null for anything else. */
  apiFailureOf(err: unknown): GitHubApiFailure | null
  /** The RS256 app JWT (iat backdated 60 s, 9 min lifetime), for a spec's fake GitHub. */
  appJwt(appId: number, privateKeyPem: string, now?: Date): string
}

/** The GitHub App service of this module's context; throws when the host injected none. */
export function githubAppOf(ctx: OfficialModuleContext): ModuleGitHubApp {
  const app = githubOf(ctx).app
  if (!app) throw new Error(`module ${ctx.moduleId}: its context's github service has no GitHub App (the core's module host injects ctx.github.app)`)
  return app
}
