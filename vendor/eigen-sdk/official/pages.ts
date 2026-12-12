import type { MemberRole } from './auth'
import type { RegistryCall } from './module'

/**
 * The server side of an official module's pages (plan/phase-module-repos.md R3, wave 3b). Route files
 * (`+page.server.ts`, `+layout.server.ts`, `+server.ts`) get a request event, not a module context,
 * so what they need from the core is bound here by the core's module host, on globalThis under a
 * versioned symbol (like host.ts): who the signed-in person is, running a registry tool as them
 * (a page is a client of the module's tools, never a side door), and the one error shape
 * (`<ErrorNotice>` in the UI kit shows it). Unbound = loud failure, never a default.
 *
 * Imports only SDK types: vendorable as is.
 */

export const PAGE_HOST_FORMAT = 'eigen.official-sdk.pages/1'
const KEY = Symbol.for(PAGE_HOST_FORMAT)

/** The signed-in member of a request. */
export type PageMember = {
  id: string
  role: MemberRole
  /** Kernel roles: what they may do as themselves. */
  roles: string[]
  /** Owner or admin. */
  admin: boolean
}

/** What an agent needs to pick a failure up (the core's AgentReport). */
export type PageAgentReport = {
  attempted: string
  tool?: string
  input?: unknown
  code?: string
  details?: unknown
  cause?: string
  nextSteps: string[]
}

/** The wire shape of an error a person sees: `fail(400, { ...report })`, `xError: PageErrorReport | null`. */
export type PageErrorReport = { error: string; agent: PageAgentReport }

export type PageReportContext = {
  /** What the person was doing, in words. */
  attempted: string
  tool?: string
  /** The tool input; redacted by the host before it is kept. */
  input?: unknown
  plain?: (err: unknown) => string
  nextSteps?: string[]
}

export type PageHost = {
  /** The member a signed-in user id is; null when they are not a member of this company. */
  member(userId: string): Promise<PageMember | null>
  /** Runs a registry tool as the caller (permission, approval, audit as for any call). */
  run(tool: string, input: unknown, call: RegistryCall): Promise<unknown>
  /** The one error shape, from a caught error (secrets redacted). */
  errorReport(err: unknown, ctx: PageReportContext): PageErrorReport
}

/** Installs the page host (the core at module load). Replaces an earlier one. */
export function bindPageHost(host: PageHost): void {
  ;(globalThis as Record<symbol, unknown>)[KEY] = host
}

/** The bound page host; throws when none is bound (a page run outside the core). */
export function pageHost(): PageHost {
  const host = (globalThis as Record<symbol, unknown>)[KEY] as PageHost | undefined
  if (!host) throw new Error(`${PAGE_HOST_FORMAT}: no page host is bound — official module pages run inside the core's module host`)
  return host
}

// ── wave 4a (appended): a click is the person's own decision; refusals without an exception ──────

export const PAGE_ACTIONS_FORMAT = 'eigen.official-sdk.page-actions/1'
const ACTIONS_KEY = Symbol.for(PAGE_ACTIONS_FORMAT)

/** `refusalReport`'s context: what the person was doing, and why it was refused. */
export type PageRefusalContext = Omit<PageReportContext, 'plain'> & { cause?: string }

export type PageActions = {
  /**
   * Runs a registry tool for an owner or admin's own click on a settings page, as the core's own
   * settings pages do (permission-checked, audited): the click IS their decision, so when the
   * approval mode gates the tool, the click is recorded as their approval and the tool runs.
   * Throws as the tool does.
   */
  runAsClick(userId: string, tool: string, input: unknown): Promise<unknown>
  /**
   * Appended (co-workers on the SDK): runs a registry tool for a member's own click with their real
   * kernel roles (permission-checked, audited), as the core's org chart pages do. When the tool waits
   * for approval, an owner's or admin's click is recorded as their approval of that same request and
   * the tool runs; a member's stays waiting (throws `approval_required`). A user who is no member
   * throws: check `pageHost().member` first. (runAsClick runs as admin; this one never elevates.)
   */
  runAsPerson(userId: string, tool: string, input: unknown): Promise<unknown>
  /** The one error shape for a refusal that is not an exception (a form sent a bad value). */
  refusalReport(error: string, ctx: PageRefusalContext): PageErrorReport
}

/** Installs the page actions (the core at module load). Replaces earlier ones. */
export function bindPageActions(actions: PageActions): void {
  ;(globalThis as Record<symbol, unknown>)[ACTIONS_KEY] = actions
}

/** The bound page actions; throws when none are bound (a page run outside the core). */
export function pageActions(): PageActions {
  const actions = (globalThis as Record<symbol, unknown>)[ACTIONS_KEY] as PageActions | undefined
  if (!actions) throw new Error(`${PAGE_ACTIONS_FORMAT}: no page actions are bound — official module pages run inside the core's module host`)
  return actions
}

// ── appended (repos on the SDK): a refusal by name, and reading an error on the page ────────────────────

/**
 * A refusal in the one error shape: a request the page refuses before any tool or service ran (a
 * malformed form field). The same as `pageActions().refusalReport` (one mechanism, wave 4a); kept as
 * the name repos calls.
 */
export function pageRefusal(error: string, ctx: PageRefusalContext): PageErrorReport {
  return pageActions().refusalReport(error, ctx)
}

/** An error as a page shows it: the sentence, and the agent report when the server sent one (the core's ShownError). */
export type PageShownError = { error: string; agent: PageAgentReport | null }

function isPageAgentReport(v: unknown): v is PageAgentReport {
  if (!v || typeof v !== 'object') return false
  const a = v as Record<string, unknown>
  return typeof a.attempted === 'string' && Array.isArray(a.nextSteps)
}

/**
 * The error half of an action or JSON answer (`{ error, agent }`), read on the client (the core's
 * shownErrorOf): null when there is no error sentence; `agent` null when it is missing or not a report.
 */
export function shownErrorOf(d: unknown): PageShownError | null {
  if (!d || typeof d !== 'object') return null
  const o = d as Record<string, unknown>
  if (typeof o.error !== 'string' || o.error === '') return null
  return { error: o.error, agent: isPageAgentReport(o.agent) ? o.agent : null }
}
