import { generateKeyPairSync } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { HUB_HEADERS, MODULE_HUB_PATHS, verifyReceipt } from 'eigen-sdk/official/hub-kit'
import { signHubRequest, verifyHubRequest } from 'eigen-sdk/official/hub-signing'
import { TEST_ONLY_MODULE_HUB_PUBLIC_KEY_SPKI } from 'eigen-sdk/official/test-kernel'
import { InstallRefused } from '../../../../http'
import { bundleOf, moduleHubFixture, publishBody } from '../../../../test-fixtures'
import * as runRoute from './[moduleId]/run/+server'
import * as bundleRoute from './bundles/[sha256]/+server'
import * as publishRoute from './publish/+server'

/**
 * The module hub's machine endpoints (POST publish, GET bundle, PUT run) on one in-memory hub; no
 * session anywhere. In a box the caller is authenticated by contribute-hub's port
 * `contribute-hub.install-auth` (live.ts; its own spec covers it). Here that port is a stand-in with
 * the same answers: a real Ed25519 signature check against the registered key (401 unknown / bad
 * signature), a replay guard (401 on a signature seen before) and revocation (403), refused as
 * InstallRefused like live.ts does.
 */

type Install = { installId: string; privateKey: string; publicKey: string }

function newInstall(id: string): Install {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519')
  return {
    installId: id,
    privateKey: privateKey.export({ format: 'der', type: 'pkcs8' }).toString('base64'),
    publicKey: publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
  }
}

function wire(active = true) {
  const f = moduleHubFixture()
  const keys = new Map<string, string>()
  const seen = new Set<string>()
  f.deps.authenticate = async (req) => {
    const headers = Object.fromEntries(req.headers.entries())
    const installId = headers[HUB_HEADERS.install]
    const publicKey = installId ? keys.get(installId) : undefined
    if (!installId || !publicKey) throw new InstallRefused(401, 'unknown_install', 'unknown install')
    const verdict = verifyHubRequest({ method: req.method, path: req.path, body: req.body, headers, publicKey, now: f.clock.now })
    if (!verdict.ok) throw new InstallRefused(401, 'bad_signature', `signature refused: ${verdict.reason}`)
    const signature = headers[HUB_HEADERS.signature]!
    if (seen.has(signature)) throw new InstallRefused(401, 'replay', 'this signature was used before')
    seen.add(signature)
    if (f.installs.get(installId)?.revokedAt) throw new InstallRefused(403, 'revoked', 'this install is revoked')
    return { installId }
  }
  const runtime = { active: async () => active, deps: async () => f.deps }
  for (const r of [publishRoute, bundleRoute, runRoute]) r._deps.runtime = runtime
  const registered = (i: Install) => {
    keys.set(i.installId, i.publicKey)
    f.installs.set(i.installId, { revokedAt: null })
    return i
  }
  return { ...f, registered }
}

const ORIGIN = 'https://os.cerberusblue.test'
const ev = (request: Request, params: Record<string, string> = {}) => ({ request, url: new URL(request.url), params, locals: { user: null } }) as never

function signedReq(i: Install, method: 'GET' | 'POST' | 'PUT', path: string, body: string, now: number) {
  const sig = signHubRequest({ method, path, body, installId: i.installId, privateKey: i.privateKey, now })
  return new Request(`${ORIGIN}${path}`, { method, body: body === '' ? undefined : body, headers: { 'content-type': 'application/json', ...sig } })
}

describe('/api/hub/modules/*', () => {
  it('answers 404 and stores nothing while the module-hub module is off', async () => {
    const f = wire(false)
    const a = f.registered(newInstall('11111111-1111-4111-8111-111111111111'))
    const b = bundleOf()
    const res = await publishRoute.POST(ev(signedReq(a, 'POST', MODULE_HUB_PATHS.publish, publishBody(b), f.clock.now)))
    expect(res.status).toBe(404)
    expect(f.moduleStore.versionsBySha.size).toBe(0)
  })

  it('publish 201 → receipt; the bundle comes back as bytes; a run report answers the runs', async () => {
    const f = wire()
    const a = f.registered(newInstall('22222222-2222-4222-8222-222222222222'))
    const b = bundleOf()
    const res = await publishRoute.POST(ev(signedReq(a, 'POST', MODULE_HUB_PATHS.publish, publishBody(b), f.clock.now)))
    expect(res.status).toBe(201)
    const { receipt } = (await res.json()) as { receipt: unknown }
    expect(verifyReceipt(receipt, [TEST_ONLY_MODULE_HUB_PUBLIC_KEY_SPKI]).ok).toBe(true)

    const got = await bundleRoute.GET(ev(signedReq(a, 'GET', MODULE_HUB_PATHS.bundle(b.sha256), '', f.clock.now + 1), { sha256: b.sha256 }))
    expect([got.status, got.headers.get('content-type')]).toEqual([200, 'application/gzip'])
    expect(Buffer.from(await got.arrayBuffer()).equals(Buffer.from(b.bytes))).toBe(true)

    const run = JSON.stringify({ v: 1, bundle_sha256: b.sha256, state: 'running' })
    const ran = await runRoute.PUT(ev(signedReq(a, 'PUT', MODULE_HUB_PATHS.run('hello'), run, f.clock.now + 2), { moduleId: 'hello' }))
    expect(ran.status).toBe(200)
  })

  it('a replay is 401, a revoked install 403, a refusal 422 with its problems', async () => {
    const f = wire()
    const a = f.registered(newInstall('33333333-3333-4333-8333-333333333333'))
    const b = bundleOf()
    const req = () => signedReq(a, 'POST', MODULE_HUB_PATHS.publish, publishBody(b), f.clock.now)
    expect((await publishRoute.POST(ev(req()))).status).toBe(201)
    expect((await publishRoute.POST(ev(req()))).status).toBe(401)
    const stranger = newInstall('44444444-4444-4444-8444-444444444444')
    expect((await publishRoute.POST(ev(signedReq(stranger, 'POST', MODULE_HUB_PATHS.publish, publishBody(b), f.clock.now + 1)))).status).toBe(401)
    const bad = await publishRoute.POST(ev(signedReq(a, 'POST', MODULE_HUB_PATHS.publish, publishBody(b, { core_api: '9.0.0' }), f.clock.now + 1)))
    expect(bad.status).toBe(422)
    expect(await bad.json()).toMatchObject({ code: 'refused', problems: [{ check: 'core_api' }] })
    f.revoke(a.installId)
    expect((await publishRoute.POST(ev(signedReq(a, 'POST', MODULE_HUB_PATHS.publish, publishBody(b), f.clock.now + 2)))).status).toBe(403)
  })
})
