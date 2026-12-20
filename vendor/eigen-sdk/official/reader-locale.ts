import type { Locale } from './i18n'
import type { ToolPrincipal } from './tools'

/**
 * The reader's language on a module's server (coreApi 1.12.0): every text a module's server code
 * writes for a person to read (a form action's `fail(...)`, an endpoint's `error(...)`, a 404, a tool
 * refusal, a notification) is written in that person's language with the module's own catalog
 * (`defineMessages`): `messages.t(key, await readerLocale(event))`.
 *
 *  - `readerLocale(event)`: a request's reader (page `load` / `actions`, `+server.ts`, embeds). A
 *    signed-in member reads their own language (their choice, else the company's); the shared demo
 *    seat reads the visitor's language cookie, else the company's; a visitor without an account reads
 *    their language cookie, else the company's.
 *  - `toolLocale(ctx)`: a tool call's caller. A person (also through the brain) reads their own
 *    language; an agent, a co-worker or a service (CLI, MCP keys) reads the company's.
 *  - `personLocale(personId)`: background work that writes to one person (a notice, a mail).
 *  - `companyLocale()`: text for the whole company (no single reader).
 *
 * Route files get a request event, not a module context, so the core binds the host on globalThis
 * under a versioned symbol (like pages.ts). Unbound = loud failure, never English by default.
 * Imports only SDK types: vendorable as is.
 */

export const READER_LOCALE_FORMAT = 'eigen.official-sdk.reader-locale/1'
const KEY = Symbol.for(READER_LOCALE_FORMAT)

/** What `readerLocale` reads from a request event (SvelteKit's RequestEvent has both). */
export type ReaderRequestEvent = { request: Request; locals?: unknown }

export type ReaderLocaleHost = {
  request(event: ReaderRequestEvent): Promise<Locale>
  principal(principal: ToolPrincipal): Promise<Locale>
  person(personId: string): Promise<Locale>
  company(): Promise<Locale>
}

/** Installs the reader-locale host (the core at module load). Replaces an earlier one. */
export function bindReaderLocaleHost(host: ReaderLocaleHost): void {
  ;(globalThis as Record<symbol, unknown>)[KEY] = host
}

function host(): ReaderLocaleHost {
  const bound = (globalThis as Record<symbol, unknown>)[KEY] as ReaderLocaleHost | undefined
  if (!bound) throw new Error(`${READER_LOCALE_FORMAT}: no reader-locale host is bound — official module server code runs inside the core's module host`)
  return bound
}

/** The language of the person a request is answered to. */
export const readerLocale = (event: ReaderRequestEvent): Promise<Locale> => host().request(event)

/** The language of a tool call's caller: a person's own, else (agent, co-worker, service) the company's. */
export const toolLocale = (ctx: { principal: ToolPrincipal }): Promise<Locale> => host().principal(ctx.principal)

/** The language one person reads the app in (background work that writes to them). */
export const personLocale = (personId: string): Promise<Locale> => host().person(personId)

/** The company's language (text with no single reader). */
export const companyLocale = (): Promise<Locale> => host().company()
