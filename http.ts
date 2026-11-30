import type { HubBinaryReply, ModuleHubDeps, ModuleHubReply, ModuleHubRequest } from './service'
import { json } from '@sveltejs/kit'
import { authenticateHubInstall, hubErrorResponse } from '$lib/server/module-hub/http'
import { MODULE_HUB_ERROR_STATUS, ModuleHubError } from './errors'

/**
 * Shared plumbing for /api/hub/modules/*: machine endpoints called by other
 * installs without a session, authenticated by their signature. The module
 * hub's deps get the contribute hub's `authenticate` from the core
 * (src/lib/server/module-hub/http.ts), so neither module imports the other.
 * While the module-hub module is off the endpoints answer 404 and do nothing
 * else (fail loud: this install is not the module hub). HubError /
 * ModuleHubError → their status; anything else is a logged 500.
 */

export type ModuleHubRuntime = {
  active: () => Promise<boolean>
  deps: () => Promise<ModuleHubDeps>
}

export const liveModuleHubRuntime: ModuleHubRuntime = {
  active: async () => (await import('./live')).moduleHubActive(),
  deps: async () => {
    const { moduleHubDeps } = await import('./live')
    return { ...(await moduleHubDeps()), authenticate: authenticateHubInstall }
  },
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
    const hub = hubErrorResponse(err)
    if (hub) return hub
    if (err instanceof ModuleHubError) return json({ error: err.message, code: err.code }, { status: MODULE_HUB_ERROR_STATUS[err.code] })
    console.error('[module-hub] request failed', err)
    return json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 })
  }
}
