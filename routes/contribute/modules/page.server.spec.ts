import { beforeEach, describe, expect, it } from 'vitest'
import { bindPageHost, type ToolDescriptor } from 'eigen-sdk/official/hub-kit'
import { bindTestHost, TestToolError } from 'eigen-sdk/official/test-kernel'
import { publishModule } from '../../../service'
import { bundleOf, moduleHubFixture, publishBody } from '../../../test-fixtures'
import { createModuleHubTools } from '../../../tools'
import { actions, load } from './+page.server'

/**
 * The page host double: the signed-in member (owner/admin → admin + member roles, member → member) and a
 * registry that refuses like the kernel's — module_inactive while the module is off, permission_denied
 * for a role the tool does not allow — and otherwise runs the module's own tool.
 */
const host = { role: 'admin' as string | null, active: true, tools: new Map<string, ToolDescriptor>() }

beforeEach(() => {
  bindTestHost()
  host.role = 'admin'
  bindPageHost({
    member: async (userId) => {
      const role = host.role
      if (!role) return null
      const admin = role === 'owner' || role === 'admin'
      return { id: userId, role: role as never, roles: admin ? ['admin', 'member'] : ['member'], admin }
    },
    run: async (name, input, call) => {
      const tool = host.tools.get(name)
      if (!tool) throw new TestToolError('not_found', `no tool ${name}`)
      if (!host.active) throw new TestToolError('module_inactive', 'module-hub is off')
      if (!(tool.permission.roles ?? []).some((r) => call.principal.roles.includes(r))) throw new TestToolError('permission_denied', `${name} is not allowed`)
      return tool.handler(call, input)
    },
    errorReport: (err) => ({ error: String(err), agent: { attempted: 'test', nextSteps: [] } }),
  })
})

async function wired(active = true) {
  const f = moduleHubFixture()
  const a = await f.registered()
  const b = bundleOf()
  await publishModule(f.deps, f.publishReq(a, publishBody(b)))
  host.active = active
  const summarized: string[] = []
  host.tools = new Map(
    createModuleHubTools({
      deps: async () => f.deps,
      summarize: async (sha) => {
        summarized.push(sha)
        return { does: 'Greets.', touches: 'Members.', sendsOut: 'Nothing.' }
      },
    }).map((t) => [t.name, t]),
  )
  return { f, a, b, summarized }
}

const ev = (search: string) => ({ locals: { user: { id: 'u1' } }, url: new URL(`https://hub.test/contribute/modules${search}`) }) as never

describe('/contribute/modules (a client of the module_hub.* tools)', () => {
  it('lists the modules, opens one with its versions, code and a file', async () => {
    const { a, b } = await wired()
    const data = (await load(ev(`?install=${a.installId}&module=hello&path=module.yaml`))) as Record<string, unknown>
    expect((data.list as { modules: { moduleId: string }[] }).modules.map((m) => m.moduleId)).toEqual(['hello'])
    expect(data.detail).toMatchObject({ module: { moduleId: 'hello' } })
    expect(data.version).toMatchObject({ bundleSha256: b.sha256 })
    expect((data.files as { path: string }[]).map((x) => x.path)).toContain('index.mjs')
    expect(data.file).toMatchObject({ path: 'module.yaml', binary: false })
    expect(data.canSummarize).toBe(true)
  })

  it('is 404 while the module hub is off, 403 for a member', async () => {
    await wired(false)
    await expect(load(ev(''))).rejects.toMatchObject({ status: 404 })
    await wired()
    host.role = 'member'
    await expect(load(ev(''))).rejects.toMatchObject({ status: 403 })
  })

  it('summarise runs module_hub.summarize', async () => {
    const { b, summarized } = await wired()
    const form = new FormData()
    form.set('bundle_sha256', b.sha256)
    const out = await actions.summarize({ locals: { user: { id: 'u1' } }, request: new Request('https://hub.test', { method: 'POST', body: form }) } as never)
    expect(out).toEqual({ summarized: b.sha256 })
    expect(summarized).toEqual([b.sha256])
  })
})
