import type { HubFileContent, HubModuleDetail, HubModuleListItem, HubVersionDetail } from '../../../types'
import { randomUUID } from 'node:crypto'
import { error, fail, redirect } from '@sveltejs/kit'
import { pageHost, toolErrorCode, type ToolPrincipal } from 'eigen-sdk/official/hub-kit'
import type { Actions, ModuleRequestEvent, PageServerLoad } from 'eigen-sdk/official/ui/types'
import { ModuleHubError } from '../../../errors'

/**
 * Contribute → Modules (plan/phase-upgrades-u2.md §7), on the module hub's
 * box: every module installs published — the list, one module's versions and
 * the installs running it, a version's manifest, files and summary, and one
 * file's code. A client of the module_hub.* registry tools, run as the
 * signed-in person with their own kernel roles (the agent and `ee` read the
 * same; what it needs from the core comes from the SDK page host). 404 while
 * the module-hub module is off; the tools' own roles decide who may read (admins).
 *
 * URL: ?q= filters the list, ?install=&module= opens a module, &sha= a
 * version, &path= a file of it.
 */

async function principal(locals: ModuleRequestEvent['locals']): Promise<ToolPrincipal> {
  if (!locals.user) throw redirect(302, '/login')
  const member = await pageHost().member(locals.user.id)
  if (!member) throw error(403, 'Only a member of this company reads the module hub.')
  return { id: member.id, kind: 'human', roles: member.roles }
}

async function call<T>(p: ToolPrincipal, tool: string, input: Record<string, unknown>): Promise<T> {
  return (await pageHost().run(tool, input, { principal: p, requestId: randomUUID() })) as T
}

function readError(err: unknown): never {
  if (toolErrorCode(err) === 'module_inactive') throw error(404, 'Not found')
  if (toolErrorCode(err) === 'permission_denied') throw error(403, 'Only an admin reads the module hub.')
  if (err instanceof ModuleHubError && err.code === 'not_found') throw error(404, err.message)
  if (err instanceof ModuleHubError && err.code === 'invalid') throw error(400, err.message)
  throw err
}

const param = (url: URL, key: string) => url.searchParams.get(key)?.trim() || undefined

export const load = (async ({ locals, url }) => {
  const p = await principal(locals)
  const query = param(url, 'q')
  const cursor = param(url, 'cursor')
  const install = param(url, 'install')
  const moduleId = param(url, 'module')
  const sha = param(url, 'sha')
  const path = param(url, 'path')
  try {
    const list = await call<{ modules: HubModuleListItem[]; cursor: string | null }>(p, 'module_hub.list', { ...(query ? { query } : {}), ...(cursor ? { cursor } : {}) })
    const detail = install && moduleId ? await call<HubModuleDetail>(p, 'module_hub.get', { install_id: install, module_id: moduleId }) : null
    const versionSha = sha ?? detail?.module.latestBundleSha256
    const version = versionSha ? await call<HubVersionDetail>(p, 'module_hub.version', { bundle_sha256: versionSha }) : null
    const tree = versionSha ? await call<{ files: { path: string; size: number; mode: number }[] }>(p, 'module_hub.tree', { bundle_sha256: versionSha }) : null
    const file = versionSha && path ? await call<HubFileContent>(p, 'module_hub.file', { bundle_sha256: versionSha, path }) : null
    return { query: query ?? '', list, detail, version, files: tree?.files ?? [], file, canSummarize: p.roles.includes('admin') }
  } catch (err) {
    readError(err)
  }
}) satisfies PageServerLoad

export const actions = {
  summarize: async ({ locals, request }) => {
    const p = await principal(locals)
    const sha = String((await request.formData()).get('bundle_sha256') ?? '')
    try {
      await call(p, 'module_hub.summarize', { bundle_sha256: sha })
      return { summarized: sha }
    } catch (err) {
      const code = toolErrorCode(err)
      if (code === 'permission_denied' || code === 'approval_required' || code === 'invalid_input') {
        return fail(code === 'invalid_input' ? 400 : 403, { error: (err as Error).message })
      }
      if (err instanceof ModuleHubError) return fail(err.code === 'not_found' ? 404 : 400, { error: err.message })
      return fail(502, { error: err instanceof Error ? err.message : String(err) })
    }
  },
} satisfies Actions
