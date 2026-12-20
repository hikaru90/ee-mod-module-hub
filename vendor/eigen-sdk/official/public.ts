/**
 * The public visitor surface (plan/phase-support.md §7, coreApi 1.1): pages and endpoints a module
 * serves with NO sign-in, under `/pub/<module id>/…`, embeddable on and callable from the sites the
 * module allows. The core host (src/lib/module-host/public.ts) answers preflight, checks the
 * origin, rate-limits, sets CORS / `frame-ancestors` and hands the handler a visitor principal
 * with no rights: no registry tools, no member data, no session. The module's own code does the work.
 *
 * Browser-safe and imports nothing: vendorable as is.
 */

/** The fixed prefix of every public URL: `/pub/<module id>/<route pattern>`. */
export const PUBLIC_PREFIX = '/pub'
/** Reserved first segment for a module's public static files: `/pub/<id>/static/<file>`. */
export const PUBLIC_STATIC_SEGMENT = 'static'
export const PUBLIC_HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const
export type PublicHttpMethod = (typeof PUBLIC_HTTP_METHODS)[number]

/** Who a public request is: a visitor, never a member. It carries no roles and reaches no tool. */
export type VisitorPrincipal = {
  kind: 'visitor'
  /** The module whose public surface was called. */
  moduleId: string
  /** The visitor token the module's `visitorToken` read from the request, or null. */
  visitorToken: string | null
  /** The `Origin` the request came from (checked against the allowed origins), or null for same-origin/no-origin. */
  origin: string | null
  roles: readonly []
}

export function visitorPrincipal(moduleId: string, visitorToken: string | null, origin: string | null): VisitorPrincipal {
  if (typeof moduleId !== 'string' || moduleId === '') throw new Error('a visitor principal names the module it called')
  return Object.freeze({ kind: 'visitor', moduleId, visitorToken, origin, roles: Object.freeze([]) as readonly [] })
}

export function isVisitor(principal: { kind: string }): principal is VisitorPrincipal {
  return principal.kind === 'visitor'
}

/**
 * What a public handler receives. Deliberately not the core's RequestEvent: no `locals`, no
 * `cookies` API, no session — even when the visitor happens to be signed in to the instance.
 */
export type PublicRequestEvent<P extends Record<string, string> = Record<string, string>> = {
  request: Request
  url: URL
  params: P
  visitor: VisitorPrincipal
  /** The client IP as the core saw it (rate limiting); null when unknown. */
  clientIp: string | null
}

export type PublicHandler<P extends Record<string, string> = Record<string, string>> = (
  event: PublicRequestEvent<P>,
) => Response | Promise<Response>

export type PublicRoute = {
  /** Pattern under `/pub/<id>`: `/chat`, `/chat/[id]/events`. Never starts with `/static`. */
  pattern: string
  /**
   * `page`: an HTML document meant to be framed (gets `Content-Security-Policy: frame-ancestors`);
   * `endpoint`: called with fetch/EventSource from allowed origins (gets CORS, preflight answered).
   */
  kind: 'page' | 'endpoint'
  handlers: Partial<Record<PublicHttpMethod, PublicHandler>>
}

/** A rate limit: at most `limit` requests per `windowSeconds`. */
export type PublicRateLimit = { limit: number; windowSeconds: number }

/** What the origin resolver gets: the request as the visitor sent it, before any handler runs. */
export type PublicOriginQuery = { url: URL; params: Record<string, string>; route: string; request: Request }

/**
 * A module's public surface, built once per loaded version from its context
 * (`OfficialModuleDefinition.publicSurface(ctx)`).
 */
export type PublicSurface = {
  routes: PublicRoute[]
  /**
   * The origins (`https://example.com`, exact scheme+host+port) allowed to frame/call this request.
   * Sites are module data, so this is the module's lookup (e.g. by `?site=`). An empty list refuses
   * the request (403); there is no "allow all".
   */
  allowedOrigins: (query: PublicOriginQuery) => Promise<readonly string[]> | readonly string[]
  rateLimit: { perIp: PublicRateLimit; perVisitor: PublicRateLimit }
  /** Reads the visitor's own token from the request (header or query); null = none yet. */
  visitorToken: (request: Request, url: URL) => string | null
  /**
   * Static files served at `/pub/<id>/static/<name>` from the bundle's client/ dir: the widget
   * loader. Served with a short cache (the loader must pick up new versions) and
   * `Access-Control-Allow-Origin: *` (a public script; it carries no data).
   */
  static?: Record<string, { file: string; contentType: string }>
}

/** Identity helper so a module's surface is checked against the type where it is written. */
export function definePublicSurface(surface: PublicSurface): PublicSurface {
  return surface
}

/**
 * A server-sent events response from a public endpoint: streamed, never buffered or compressed on
 * the way (`no-transform`, `X-Accel-Buffering: no`). `send` writes one event; `close` ends it. The
 * stream is closed when the visitor goes away (`signal`).
 */
export function sseResponse(
  signal: AbortSignal,
  start: (send: (event: { event?: string; data: string; id?: string }) => void, close: () => void) => void | Promise<void>,
): Response {
  const encoder = new TextEncoder()
  let closed = false
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const close = () => {
        if (closed) return
        closed = true
        controller.close()
      }
      const send = (e: { event?: string; data: string; id?: string }) => {
        if (closed) return
        let out = ''
        if (e.id !== undefined) out += `id: ${e.id.replace(/[\r\n]/g, '')}\n`
        if (e.event !== undefined) out += `event: ${e.event.replace(/[\r\n]/g, '')}\n`
        for (const line of e.data.split(/\r?\n/)) out += `data: ${line}\n`
        controller.enqueue(encoder.encode(`${out}\n`))
      }
      signal.addEventListener('abort', close, { once: true })
      // A comment first so proxies open the stream at once.
      controller.enqueue(encoder.encode(': open\n\n'))
      await start(send, close)
    },
    cancel() {
      closed = true
    },
  })
  return new Response(body, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      'x-accel-buffering': 'no',
      connection: 'keep-alive',
    },
  })
}
