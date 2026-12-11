import type { HubBinaryReply, ModuleHubDeps, ModuleHubReply, ModuleHubRequest } from './service'
import { json } from '@sveltejs/kit'
import { moduleHubContext } from './context'
import { MODULE_HUB_ERROR_STATUS, ModuleHubError } from './errors'

/**
 * Shared plumbing for /api/hub/modules/*: machine endpoints called by other installs without a
 * session, authenticated by their signature — the contribute hub's check (installs, signature,
 * revoked, replay guard, rate limit) through its port `contribute-hub.install-auth` (live.ts), so
 * neither module imports the other. While the module-hub module is off the endpoints answer 404 and
 * do nothing else (fail loud: this install is not the module hub). A refused signature /
 * ModuleHubError → their status; anything else is a logged 500.
 */

/** The contribute hub refused the install's signed request (401 / 403 / 429): its status, code and message as is. */
export class InstallRefused extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'InstallRefused'
  }
}

export type ModuleHubRuntime = {
  active: () => Promise<boolean>
  deps: () => Promise<ModuleHubDeps>
}

export const liveModuleHubRuntime: ModuleHubRuntime = {
  active: async () => (await import('./live')).moduleHubActive(moduleHubContext()),
  deps: async () => (await import('./live')).moduleHubDeps(moduleHubContext()),
}

export async function moduleHubRoute(
  runtime: ModuleHubRuntime,
  request: Request,
  url: URL,
  run: (deps: ModuleHubDeps, req: ModuleHubRequest) => Promise<ModuleHubReply | HubBinaryReply>,
): Promise<Response> {
  if (!(await runtime.active())) return json({ error: 'Not found', code: 'not_found' }, { status: 404 })
  try {
    // The raw body, read once: the signature covers exactly these bytes, and the same string is parsed.
    const body = await request.text()
    const out = await run(await runtime.deps(), { method: request.method, path: url.pathname, headers: request.headers, body })
    if ('bytes' in out) {
      return new Response(new Uint8Array(out.bytes), {
        status: out.status,
        headers: { 'content-type': out.contentType, 'content-length': String(out.bytes.byteLength) },
      })
    }
    return json(out.body, { status: out.status })
  } catch (err) {
    if (err instanceof InstallRefused) return json({ error: err.message, code: err.code }, { status: err.status })
    if (err instanceof ModuleHubError) return json({ error: err.message, code: err.code }, { status: MODULE_HUB_ERROR_STATUS[err.code] })
    console.error('[module-hub] request failed', err)
    return json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 })
  }
}
