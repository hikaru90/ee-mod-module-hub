/**
 * Route files of an official module (scripts/module-build/README.md: `routes/<url path>/+server.ts`
 * under an `api` mount of release.json): the event the core's endpoint host hands an endpoint and
 * the handler type. Structurally a subset of SvelteKit's RequestEvent (the host passes the whole
 * event); a module on the SDK types its endpoints with these instead of the core's module-kit.
 */
export type ModuleRequestEvent<P extends Record<string, string> = Record<string, string>> = {
  request: Request
  url: URL
  params: P
}

export type RequestHandler<P extends Record<string, string> = Record<string, string>> = (
  event: ModuleRequestEvent<P>,
) => Response | Promise<Response>

// ── wave 5 groundwork (messages/calls on the SDK, appended): CSRF rule, slow bodies, embeds ───────
import type { OfficialModuleContext } from './module'

/**
 * The cross-site form rule (SvelteKit's `csrf.checkOrigin`, run by the core as its first `handle`;
 * moved here from src/lib/server/csrf.ts, which re-exports it): a POST/PUT/PATCH/DELETE with a form
 * Content-Type is refused unless its Origin is the app's own — except the paths other servers call by
 * design, each authenticated on its own (SNS-signed SES events and inbound mail, RFC 8058 one-click
 * unsubscribe, the LiveKit webhook's JWT). A module's spec checks its endpoints against the same rule.
 */
export const CSRF_EXEMPT_PATHS: readonly string[] = ['/api/mail/ses-events', '/api/mail/ses-inbound', '/api/mail/unsubscribe', '/api/calls/livekit', '/pub']

const FORM_TYPES = new Set(['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain', 'application/x-sveltekit-formdata'])
const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export function isCsrfExempt(pathname: string): boolean {
  return CSRF_EXEMPT_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

/** True when SvelteKit's checkOrigin rule would refuse this request (exempt paths excluded). */
export function isForbiddenCrossSiteForm(request: Request, url: URL): boolean {
  if (!UNSAFE.has(request.method)) return false
  const type = (request.headers.get('content-type') ?? '').split(';', 1)[0]!.trim().toLowerCase()
  if (!FORM_TYPES.has(type)) return false
  if (request.headers.get('origin') === url.origin) return false
  return !isCsrfExempt(url.pathname)
}

export function csrfRefusal(request: Request): Response {
  const message = `Cross-site ${request.method} form submissions are forbidden`
  if (request.headers.get('accept') === 'application/json') {
    return new Response(JSON.stringify({ message }), { status: 403, headers: { 'content-type': 'application/json' } })
  }
  return new Response(message, { status: 403 })
}

/**
 * Request bodies with an idle deadline (the core's $lib/server/http/body-deadline; the 2026-12-03
 * outage): `read` runs on a guarded body that is cancelled when the client sends nothing for the
 * idle window, and the read then throws the core's stalled error — `isStalled(err)` recognises it and
 * `stalledResponse()` is the 408 with the sentence people see.
 */
export type ModuleHttp = {
  readBodyWithIdleDeadline<T>(request: Request, read: (request: Request) => Promise<T>, opts?: { idleMs?: number }): Promise<T>
  isStalled(err: unknown): boolean
  stalledResponse(): Response
}

/**
 * One module's island placed inside another module's page (plan/phase-module-releases.md §11):
 * `load(event, '<id>.<name>')` in the host page's load, null when that module is not loaded or is
 * switched off (nothing renders). The payload is the core's island payload, opaque to the module:
 * the page hands it to the kit's embed renderer unchanged.
 */
/** An island's root props as the host renders them (contracts/official-module.ts IslandProps). */
export type ModuleIslandProps = {
  data: Record<string, unknown>
  layoutData: Record<string, unknown>[]
  form: unknown
  url: string
  params: Record<string, string>
  status: number
  /** A page island's route pattern (`/m/x/[id]`): one client entry serves all of a module's pages. Absent for an embed. */
  route?: string
  coreData?: Record<string, unknown>
}

/** Another module's embed as its load hands it to `<ModuleEmbed>`: the island payload plus the embed's name. */
export type ModuleEmbedPayload = {
  embed: string
  id: string
  version: string
  client: string
  css: string[]
  html: string
  head: string
  props: ModuleIslandProps
}
export type ModuleEmbeds = {
  load(event: ModuleRequestEvent, fullName: string): Promise<ModuleEmbedPayload | null>
}

/** What the host adds to a module's context for these services. */
export type WithHttp = { http: ModuleHttp }
export type WithEmbeds = { embeds: ModuleEmbeds }

/** The request-body helpers of this module's context; throws when the host injected none. */
export function httpOf(ctx: OfficialModuleContext): ModuleHttp {
  const http = (ctx as OfficialModuleContext & Partial<WithHttp>).http
  if (!http) throw new Error(`module ${ctx.moduleId}: its context has no http service (the core's module host injects ctx.http)`)
  return http
}

/** The embed loader of this module's context; throws when the host injected none. */
export function embedsOf(ctx: OfficialModuleContext): ModuleEmbeds {
  const embeds = (ctx as OfficialModuleContext & Partial<WithEmbeds>).embeds
  if (!embeds) throw new Error(`module ${ctx.moduleId}: its context has no embed loader (the core's module host injects ctx.embeds)`)
  return embeds
}

// ── drive on the SDK (appended): the request-body idle deadline itself (moved from the core's
// src/lib/server/http/body-deadline.ts, which re-exports it), so a module's routes and specs use
// the one implementation; ctx.http stays the host's way in for modules that read it there.
/** An upload body that delivers no bytes for this long is aborted (incident 2026-12-03, P0 step 4). */
export const REQUEST_BODY_IDLE_TIMEOUT_MS = 30_000

/** The sentence a person sees when their upload stopped sending (HTTP 408). */
export const REQUEST_BODY_STALLED_SENTENCE =
  'The upload stopped sending data for 30 seconds, so it was cancelled; try again.'

/** The request body delivered no bytes within the idle deadline; its stream was cancelled. */
export class RequestBodyStalledError extends Error {
  readonly idleMs: number
  constructor(idleMs: number) {
    super(`the request body sent no data for ${idleMs} ms`)
    this.name = 'RequestBodyStalledError'
    this.idleMs = idleMs
  }
}

/**
 * Reads a request body with `read` (`r => r.formData()`, `r => r.arrayBuffer()`, …), aborting it
 * when the client sends nothing for `idleMs`: the body stream is cancelled (the adapter drops the
 * socket, and what was buffered so far is garbage) and RequestBodyStalledError is thrown. The idle
 * clock runs only while the reader waits on the client, so a slow parser never counts as a stall.
 * Never trusts the client to finish: a stalled body used to wait forever (the 2026-12-03 outage).
 */
export async function readBodyWithIdleDeadline<T>(
  request: Request,
  read: (request: Request) => Promise<T>,
  { idleMs = REQUEST_BODY_IDLE_TIMEOUT_MS }: { idleMs?: number } = {},
): Promise<T> {
  if (!request.body) return read(request)
  const source = request.body.getReader()
  let timer: ReturnType<typeof setTimeout> | undefined
  let stalled = false

  const guarded = new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        timer = setTimeout(() => {
          stalled = true
          const err = new RequestBodyStalledError(idleMs)
          controller.error(err)
          source.cancel(err).catch(() => {})
        }, idleMs)
        try {
          const { done, value } = await source.read()
          clearTimeout(timer)
          if (stalled) return
          if (done) controller.close()
          else controller.enqueue(value)
        } catch (err) {
          clearTimeout(timer)
          if (!stalled) controller.error(err)
        }
      },
      cancel(reason) {
        clearTimeout(timer)
        return source.cancel(reason)
      },
    },
    { highWaterMark: 0 },
  )

  const wrapped = new Request(request.url, {
    method: request.method,
    headers: request.headers,
    body: guarded,
    duplex: 'half',
  } as RequestInit)
  try {
    return await read(wrapped)
  } catch (err) {
    if (stalled) throw new RequestBodyStalledError(idleMs)
    throw err
  } finally {
    clearTimeout(timer)
  }
}

/** The 408 answer for a stalled body: the plain sentence (and a code for clients that branch on it). */
export function requestBodyStalledResponse(): Response {
  return new Response(JSON.stringify({ error: REQUEST_BODY_STALLED_SENTENCE, code: 'body_stalled' }), {
    status: 408,
    headers: { 'content-type': 'application/json' },
  })
}
