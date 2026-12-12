/**
 * Approved hosts (plan/phase-upgrades-u2.md D6 as built): a plain `fetch('https://…')` in a
 * company module, with no code of the module author's.
 *
 * A module unit has no network: no IP sockets at all, only unix sockets. A module that lists
 * hosts in module.yaml `permissions.network` (`api.dataforseo.com:443`, approved by an admin)
 * gets one unix socket from ee, named by `EE_MODULE_EGRESS_SOCKET`, with ee's egress proxy
 * behind it. Importing this file (module-runtime.ts does) points Node's own fetch at that socket:
 * every https request opens a `CONNECT host:port` tunnel through it and runs TLS end to end with
 * the host inside the tunnel. ee lets through only the approved hosts, resolves them itself and
 * refuses private addresses; a refusal comes back as a failed fetch whose `cause` says why.
 *
 * Only https: ee forwards no plain HTTP. Inside a module unit without approved hosts, a fetch
 * fails with a sentence saying to list the host. Tests (`node test.ts`, outside a unit) are not
 * touched: they have no network either, so stub what you fetch.
 *
 * How: Node's fetch is undici, and it reads its dispatcher from a global that undici itself
 * defines for exactly this (`Symbol.for('undici.globalDispatcher.1')`). This file replaces it
 * with an Agent of Node's own undici whose connector dials the egress socket. No dependency.
 *
 * Vendored into every module (`<id>/vendor/eigen-sdk/`, D9): imports only `node:*`, erasable
 * TypeScript only (Node 22's type stripping).
 */
import { connect, type Socket } from 'node:net'
import { connect as tlsConnect } from 'node:tls'

export const MODULE_EGRESS_SOCKET_ENV = 'EE_MODULE_EGRESS_SOCKET'

const DISPATCHER = Symbol.for('undici.globalDispatcher.1')
const HEAD_MAX = 16 * 1024
const TUNNEL_TIMEOUT_MS = 15_000

/** What undici hands a connector. */
type ConnectOptions = { hostname: string; protocol: string; port: string | number; servername?: string | null }
type ConnectCallback = (err: Error | null, socket: Socket | null) => void
type AgentClass = new (options: { connect: (opts: ConnectOptions, cb: ConnectCallback) => void }) => object

/** ee's egress proxy said no (or could not reach the host): `status` is its HTTP answer, the message its reason. */
export class EgressRefusedError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'EgressRefusedError'
    this.status = status
  }
}

/** A raw tunnel to `host:port` through the egress socket (after ee's 200). */
export function openTunnel(socketPath: string, host: string, port: number): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const socket = connect(socketPath)
    let head = Buffer.alloc(0)
    let refused = false
    const fail = (err: Error) => {
      socket.destroy()
      reject(err)
    }
    socket.setTimeout(TUNNEL_TIMEOUT_MS, () => fail(new Error(`ee's egress proxy did not answer for ${host}:${port} within ${TUNNEL_TIMEOUT_MS / 1000} s`)))
    socket.once('error', (err) => fail(new Error(`ee's egress socket ${socketPath} could not be reached: ${err.message}`)))
    socket.once('connect', () => socket.write(`CONNECT ${host}:${port} HTTP/1.1\r\nHost: ${host}:${port}\r\n\r\n`))
    const onData = (chunk: Buffer) => {
      head = Buffer.concat([head, chunk])
      const end = head.indexOf('\r\n\r\n')
      if (end < 0) {
        if (head.length > HEAD_MAX) fail(new Error("ee's egress proxy sent an answer too long to read"))
        return
      }
      const status = Number(/^HTTP\/1\.[01] (\d{3})/.exec(head.subarray(0, end).toString('latin1'))?.[1] ?? 0)
      if (status === 200) {
        socket.off('data', onData)
        socket.setTimeout(0)
        socket.removeAllListeners('error')
        const rest = head.subarray(end + 4)
        if (rest.length > 0) socket.unshift(rest)
        resolve(socket)
        return
      }
      // A refusal: the proxy writes its reason as the body and closes.
      if (refused) return
      refused = true
      socket.once('end', () => {
        const reason = head.subarray(end + 4).toString('utf8').trim() || `status ${status}`
        fail(new EgressRefusedError(status, `${host}:${port}: ${reason}`))
      })
    }
    socket.on('data', onData)
  })
}

/** The connector undici calls for every new connection: a tunnel, then TLS to the host inside it. */
function egressConnector(socketPath: string) {
  return (opts: ConnectOptions, cb: ConnectCallback): void => {
    if (opts.protocol !== 'https:') {
      cb(new Error(`${opts.hostname}: modules reach hosts over https only (ee forwards no plain HTTP); use https://${opts.hostname}`), null)
      return
    }
    const port = Number(opts.port) || 443
    openTunnel(socketPath, opts.hostname, port).then(
      (raw) => {
        const tls = tlsConnect({ socket: raw, servername: opts.servername || opts.hostname, ALPNProtocols: ['http/1.1'] })
        tls.once('secureConnect', () => {
          tls.removeAllListeners('error')
          cb(null, tls)
        })
        tls.once('error', (err) => {
          raw.destroy()
          cb(err, null)
        })
      },
      (err: Error) => cb(err, null),
    )
  }
}

/** Node's own undici Agent class (no dependency): the one its fetch creates on first use. */
async function nodeAgentClass(): Promise<AgentClass> {
  const slot = globalThis as unknown as Record<symbol, { constructor?: unknown; dispatch?: unknown } | undefined>
  // A data: URL never touches the network; it makes Node create its default dispatcher.
  if (slot[DISPATCHER] === undefined) await fetch('data:,')
  const current = slot[DISPATCHER]
  if (typeof current?.dispatch !== 'function' || typeof current.constructor !== 'function') {
    throw new Error("this Node's fetch has no dispatcher the eigen SDK can point at ee's egress proxy (it needs Node 22's built-in fetch)")
  }
  return current.constructor as AgentClass
}

/** Points every fetch of this process at ee's egress socket. */
export async function installEgress(socketPath: string): Promise<void> {
  const Agent = await nodeAgentClass()
  ;(globalThis as unknown as Record<symbol, unknown>)[DISPATCHER] = new Agent({ connect: egressConnector(socketPath) })
}

/** Inside a module unit without approved hosts: every fetch fails with what to do. */
async function installNoEgress(moduleId: string): Promise<void> {
  const Agent = await nodeAgentClass()
  ;(globalThis as unknown as Record<symbol, unknown>)[DISPATCHER] = new Agent({
    connect: (opts, cb) =>
      cb(new Error(`module ${moduleId} has no approved hosts: list "${opts.hostname}:${Number(opts.port) || 443}" in module.yaml permissions.network (an admin approves it on deploy)`), null),
  })
}

// On import: inside a module unit, fetch goes through ee's egress proxy (or says why it can't).
const egressSocket = process.env[MODULE_EGRESS_SOCKET_ENV]
if (egressSocket) await installEgress(egressSocket)
else if (process.env.EE_MODULE_ID) await installNoEgress(process.env.EE_MODULE_ID)
