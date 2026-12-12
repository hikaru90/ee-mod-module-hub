import { randomUUID } from 'node:crypto'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { MODULE_HUB_PATHS } from 'eigen-sdk/official/hub-kit'
import { dbModuleHubStore, type ModuleHubDb } from './db-store'
import * as schema from './schema'
import { getHubModule, listHubModules, publishModule, reportModuleRun } from './service'
import { bundleOf, COMMIT_B, helloFiles, moduleHubFixture, publishBody, withFile } from './test-fixtures'

/**
 * The module hub over real Postgres (the core's test DB, :5433). Needs DATABASE_URL with the core's
 * migrations applied (0180: hub_modules, hub_module_versions, hub_module_runs); skipped without it.
 *
 * The listing's `activeInstallIds` is contribute-hub's port contribute-hub.installs in a box (live.ts);
 * here it is the fixture's installs that are not revoked, so revoking hides an install's modules.
 */

const url = process.env.DATABASE_URL?.trim()

describe.skipIf(!url)('module hub store (Postgres)', () => {
  let sql: postgres.Sql
  let db: ModuleHubDb
  const installs: string[] = []

  beforeAll(() => {
    sql = postgres(url!, { prepare: false, max: 2, onnotice: () => {} })
    db = drizzle(sql, { schema })
  })

  afterAll(async () => {
    if (installs.length > 0) {
      await sql`delete from hub_module_runs where install_id in ${sql(installs)}`
      await sql`delete from hub_modules where install_id in ${sql(installs)}`
      await sql`delete from hub_module_versions where install_id in ${sql(installs)}`
    }
    await sql.end()
  })

  function hub() {
    const f = moduleHubFixture()
    f.clock.now = Date.now()
    const activeInstallIds = async () => [...f.installs].filter(([, i]) => i.revokedAt === null).map(([id]) => id)
    f.deps.store = dbModuleHubStore(db, activeInstallIds)
    return f
  }

  it('publishes, repeats, refuses another bundle for the commit, lists, reads and records runs', async () => {
    const f = hub()
    const a = await f.registered()
    installs.push(a.installId)
    const d = f.deps
    // A unique module per run so the bundle sha never collides with an earlier run's rows.
    const id = `hub${randomUUID().slice(0, 8)}`
    const files = withFile(helloFiles(), 'module.yaml', new TextDecoder().decode(helloFiles().find((x) => x.path === 'module.yaml')!.content).replace('id: hello', `id: ${id}`))
    const v1 = bundleOf(files)
    const first = await publishModule(d, f.publishReq(a, publishBody(v1)))
    expect(first.status).toBe(201)
    const again = await publishModule(d, f.publishReq(a, publishBody(v1)))
    expect(again).toEqual({ status: 200, body: first.body })

    const v2 = bundleOf(withFile(files, 'README.md', `${randomUUID()}\n`))
    expect((await publishModule(d, f.publishReq(a, publishBody(v2)))).status).toBe(409)
    expect((await publishModule(d, f.publishReq(a, publishBody(v2, { commit: COMMIT_B })))).status).toBe(201)

    const run = JSON.stringify({ v: 1, bundle_sha256: v2.sha256, state: 'running' })
    expect((await reportModuleRun(d, f.req(a, 'PUT', MODULE_HUB_PATHS.run(id), run), id)).status).toBe(200)
    const stopped = JSON.stringify({ v: 1, bundle_sha256: v2.sha256, state: 'stopped' })
    await reportModuleRun(d, f.req(a, 'PUT', MODULE_HUB_PATHS.run(id), stopped), id)

    const listed = await listHubModules(d, { query: id })
    expect(listed.modules).toEqual([expect.objectContaining({ installId: a.installId, moduleId: id, versions: 2, latestBundleSha256: v2.sha256, description: expect.any(String) })])
    const detail = await getHubModule(d, a.installId, id)
    expect(detail.versions.map((v) => v.bundleSha256)).toEqual([v2.sha256, v1.sha256])
    expect(detail.runs).toEqual([expect.objectContaining({ installId: a.installId, state: 'stopped', version: '0.1.0' })])

    await d.store.setSummary(v2.sha256, { does: 'd', touches: 't', sendsOut: 's' }, new Date(f.clock.now))
    expect((await d.store.getVersion(v2.sha256))?.summary).toEqual({ does: 'd', touches: 't', sendsOut: 's' })

    f.revoke(a.installId)
    expect((await listHubModules(d, { query: id })).modules).toEqual([])
    expect(await d.store.getVersion(v1.sha256)).not.toBeNull()
  })
})
