import { createHash, createPrivateKey, createPublicKey, sign, verify } from 'node:crypto'
import { HUB_HEADERS, HUB_MAX_SKEW_MS } from './published/contribute-hub/wire'

/**
 * The request signature of the install ↔ hub wire (contribute-wire.ts holds its schemas): Ed25519 over
 * method, path, timestamp and the body's SHA-256. Its own entry, `eigen-sdk/official/hub-signing`
 * (node only, needs node:crypto), so the barrel stays browser-safe.
 */

function canonical(method: string, path: string, timestamp: string, body: string): Buffer {
  const bodyHash = createHash('sha256').update(body).digest('hex')
  return Buffer.from(`v1\n${method.toUpperCase()}\n${path}\n${timestamp}\n${bodyHash}`)
}

/** Headers for a request signed with the install's Ed25519 key (PKCS8 DER, base64). */
export function signHubRequest(input: {
  method: string
  path: string
  body: string
  installId: string
  privateKey: string
  now: number
}): Record<string, string> {
  const timestamp = String(input.now)
  const key = createPrivateKey({ key: Buffer.from(input.privateKey, 'base64'), format: 'der', type: 'pkcs8' })
  const signature = sign(null, canonical(input.method, input.path, timestamp, input.body), key).toString('base64')
  return {
    [HUB_HEADERS.install]: input.installId,
    [HUB_HEADERS.timestamp]: timestamp,
    [HUB_HEADERS.signature]: signature,
  }
}

export type HubVerifyResult = { ok: true; installId: string } | { ok: false; reason: 'headers' | 'skew' | 'signature' }

/** Checks a request against the install's registered public key (SPKI DER, base64). Replay of the same signature inside the window is the hub's to refuse. */
export function verifyHubRequest(input: {
  method: string
  path: string
  body: string
  headers: Record<string, string | undefined>
  publicKey: string
  now: number
}): HubVerifyResult {
  const installId = input.headers[HUB_HEADERS.install]
  const timestamp = input.headers[HUB_HEADERS.timestamp]
  const signature = input.headers[HUB_HEADERS.signature]
  if (!installId || !timestamp || !signature || !/^\d+$/.test(timestamp)) return { ok: false, reason: 'headers' }
  if (Math.abs(input.now - Number(timestamp)) > HUB_MAX_SKEW_MS) return { ok: false, reason: 'skew' }
  const key = createPublicKey({ key: Buffer.from(input.publicKey, 'base64'), format: 'der', type: 'spki' })
  const good = verify(null, canonical(input.method, input.path, timestamp, input.body), key, Buffer.from(signature, 'base64'))
  return good ? { ok: true, installId } : { ok: false, reason: 'signature' }
}
