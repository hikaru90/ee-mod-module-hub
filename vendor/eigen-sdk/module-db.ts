/**
 * The module's own tables (plan/phase-module-tables.md): a small Postgres client for a company
 * module, with no dependencies. ee hands every module its own connection in
 * `EE_MODULE_DATABASE_URL`: its login role on its own schema `mod_x_<id>` in the company database,
 * over Postgres's socket directory (a module has no network). Tables come from the module's
 * `migrations/NNNN_name.sql` files, which the kernel runs on every deploy (add-only); queries run
 * with `search_path` = that schema, so `SELECT * FROM entries` is the module's own table. The role
 * can reach nothing else: no core table, no other module's schema.
 *
 *   const db = await connectModuleDb()
 *   await db.query('INSERT INTO entries (id, minutes) VALUES ($1, $2)', [id, 30])
 *   const { rows } = await db.query<{ minutes: number }>('SELECT minutes FROM entries WHERE id = $1', [id])
 *   await db.transaction(async (tx) => { await tx.query(…); await tx.query(…) })
 *
 * Values travel as text: null, string, number, bigint, boolean, Date (ISO), Uint8Array (bytea) and
 * plain objects/arrays (JSON). Rows come back as objects; int2/int4/float/oid as numbers, int8 as
 * a number when it is a safe integer (else a string), numeric as a string, bool as boolean,
 * json/jsonb parsed, bytea as a Buffer, everything else (dates, uuids, text) as a string.
 *
 * One connection, queries one after another (the role has a small, fixed connection limit). The
 * connection is opened on the first query and again after it dropped.
 *
 * Vendored into every module (`<id>/vendor/eigen-sdk/`, D9): imports only `node:*`, erasable
 * TypeScript only (Node 22's type stripping).
 */
import { createHash, createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto'
import { connect, type Socket } from 'node:net'

export const MODULE_DATABASE_ENV = 'EE_MODULE_DATABASE_URL'

export type Row = Record<string, unknown>
export type QueryResult<T = Row> = { rows: T[]; rowCount: number | null; command: string }
export type Queryable = { query<T = Row>(text: string, params?: unknown[]): Promise<QueryResult<T>> }
export type ModuleDb = Queryable & {
  /** Runs `fn` between BEGIN and COMMIT (ROLLBACK when it throws), nothing else in between. */
  transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>
  close(): Promise<void>
}

/** A Postgres error: `code` is the SQLSTATE (23505 unique violation, 42P01 no such table, …). */
export class ModuleDbError extends Error {
  code: string
  detail?: string
  constructor(fields: Record<string, string>) {
    super(fields.M ?? 'database error')
    this.name = 'ModuleDbError'
    this.code = fields.C ?? ''
    if (fields.D) this.detail = fields.D
  }
}

/** The module's connection URL; loud when ee handed none (the module runs outside eigenEnterprise). */
export function moduleDatabaseUrl(env: Record<string, string | undefined> = process.env): string {
  const url = env[MODULE_DATABASE_ENV]?.trim()
  if (!url) throw new Error(`${MODULE_DATABASE_ENV} is not set: a module gets its database from eigenEnterprise when it is deployed`)
  return url
}

type Target = { user: string; password: string; database: string; path?: string; host?: string; port: number }

function parseUrl(raw: string): Target {
  const u = new URL(raw)
  if (u.protocol !== 'postgres:' && u.protocol !== 'postgresql:') throw new Error('the module database URL is not a postgres:// URL')
  const port = Number(u.port || 5432)
  const socketDir = u.searchParams.get('host')
  const t: Target = {
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.slice(1)),
    port,
  }
  if (socketDir?.startsWith('/')) t.path = `${socketDir}/.s.PGSQL.${port}`
  else t.host = u.hostname
  return t
}

type Message = { type: string; body: Buffer }

class Wire {
  private socket: Socket
  private buf = Buffer.alloc(0)
  private inbox: Message[] = []
  private waiting: { resolve: (m: Message) => void; reject: (e: Error) => void } | null = null
  private failure: Error | null = null
  closed = false

  constructor(t: Target) {
    this.socket = t.path ? connect(t.path) : connect(t.port, t.host!)
    this.socket.on('data', (chunk: Buffer) => {
      this.buf = Buffer.concat([this.buf, chunk])
      while (this.buf.length >= 5) {
        const len = this.buf.readInt32BE(1)
        if (this.buf.length < 1 + len) break
        const m = { type: String.fromCharCode(this.buf[0]!), body: this.buf.subarray(5, 1 + len) }
        this.buf = this.buf.subarray(1 + len)
        if (m.type === 'N' || m.type === 'S' || m.type === 'K' || m.type === 'A') continue
        if (this.waiting) {
          const w = this.waiting
          this.waiting = null
          w.resolve(m)
        } else this.inbox.push(m)
      }
    })
    const fail = (err: Error) => {
      this.closed = true
      this.failure ??= err
      const w = this.waiting
      this.waiting = null
      w?.reject(this.failure)
    }
    this.socket.on('error', fail)
    this.socket.on('close', () => fail(new Error('the module database connection closed')))
  }

  next(): Promise<Message> {
    const m = this.inbox.shift()
    if (m) return Promise.resolve(m)
    if (this.failure) return Promise.reject(this.failure)
    return new Promise((resolve, reject) => (this.waiting = { resolve, reject }))
  }

  send(type: string, ...parts: Buffer[]): void {
    const body = Buffer.concat(parts)
    const head = Buffer.alloc(type ? 5 : 4)
    if (type) head.write(type, 0, 'latin1')
    head.writeInt32BE(body.length + 4, type ? 1 : 0)
    this.socket.write(Buffer.concat([head, body]))
  }

  end(): void {
    if (!this.closed) this.send('X')
    this.socket.end()
    this.closed = true
  }
}

const cstr = (s: string) => Buffer.from(`${s}\0`, 'utf8')
const i16 = (n: number) => {
  const b = Buffer.alloc(2)
  b.writeInt16BE(n)
  return b
}
const i32 = (n: number) => {
  const b = Buffer.alloc(4)
  b.writeInt32BE(n)
  return b
}

function errorFields(body: Buffer): Record<string, string> {
  const out: Record<string, string> = {}
  let i = 0
  while (i < body.length && body[i] !== 0) {
    const end = body.indexOf(0, i + 1)
    out[String.fromCharCode(body[i]!)] = body.toString('utf8', i + 1, end)
    i = end + 1
  }
  return out
}

async function scram(wire: Wire, password: string): Promise<void> {
  const nonce = randomBytes(18).toString('base64')
  const firstBare = `n=,r=${nonce}`
  const first = Buffer.from(`n,,${firstBare}`, 'utf8')
  wire.send('p', cstr('SCRAM-SHA-256'), i32(first.length), first)
  const cont = await wire.next()
  if (cont.type === 'E') throw new ModuleDbError(errorFields(cont.body))
  if (cont.type !== 'R' || cont.body.readInt32BE(0) !== 11) throw new Error('the database sent an unexpected SCRAM message')
  const serverFirst = cont.body.subarray(4).toString('utf8')
  const attrs = Object.fromEntries(serverFirst.split(',').map((p) => [p[0], p.slice(2)]))
  if (!attrs.r?.startsWith(nonce) || !attrs.s || !attrs.i) throw new Error('the database sent an invalid SCRAM challenge')
  const salted = pbkdf2Sync(password, Buffer.from(attrs.s, 'base64'), Number(attrs.i), 32, 'sha256')
  const clientKey = createHmac('sha256', salted).update('Client Key').digest()
  const storedKey = createHash('sha256').update(clientKey).digest()
  const withoutProof = `c=biws,r=${attrs.r}`
  const authMessage = `${firstBare},${serverFirst},${withoutProof}`
  const signature = createHmac('sha256', storedKey).update(authMessage).digest()
  const proof = Buffer.from(clientKey.map((b, i) => b ^ signature[i]!))
  wire.send('p', Buffer.from(`${withoutProof},p=${proof.toString('base64')}`, 'utf8'))
  const final = await wire.next()
  if (final.type === 'E') throw new ModuleDbError(errorFields(final.body))
  if (final.type !== 'R' || final.body.readInt32BE(0) !== 12) throw new Error('the database sent an unexpected SCRAM message')
  const serverKey = createHmac('sha256', salted).update('Server Key').digest()
  const expected = createHmac('sha256', serverKey).update(authMessage).digest()
  const got = Buffer.from(final.body.subarray(4).toString('utf8').replace(/^v=/, ''), 'base64')
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) throw new Error('the database could not prove it knows the module password')
}

async function open(t: Target): Promise<Wire> {
  const wire = new Wire(t)
  const params = Buffer.concat([cstr('user'), cstr(t.user), cstr('database'), cstr(t.database), cstr('client_encoding'), cstr('UTF8'), Buffer.from([0])])
  wire.send('', i32(196608), params)
  for (;;) {
    const m = await wire.next()
    if (m.type === 'E') throw new ModuleDbError(errorFields(m.body))
    if (m.type === 'Z') return wire
    if (m.type !== 'R') continue
    const code = m.body.readInt32BE(0)
    if (code === 0) continue
    if (code === 10) await scram(wire, t.password)
    else if (code === 3) wire.send('p', cstr(t.password))
    else if (code === 5) {
      const inner = createHash('md5').update(t.password + t.user).digest('hex')
      wire.send('p', cstr(`md5${createHash('md5').update(inner).update(m.body.subarray(4, 8)).digest('hex')}`))
    } else throw new Error(`the database asks for an authentication this client does not speak (${code})`)
  }
}

function toText(v: unknown): string | null {
  if (v === null || v === undefined) return null
  if (v instanceof Date) return v.toISOString()
  if (v instanceof Uint8Array) return `\\x${Buffer.from(v).toString('hex')}`
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

function fromText(oid: number, text: string): unknown {
  switch (oid) {
    case 16:
      return text === 't'
    case 21:
    case 23:
    case 26:
    case 700:
    case 701:
      return Number(text)
    case 20: {
      const n = Number(text)
      return Number.isSafeInteger(n) ? n : text
    }
    case 114:
    case 3802:
      return JSON.parse(text)
    case 17:
      return Buffer.from(text.slice(2), 'hex')
    default:
      return text
  }
}

async function run<T>(wire: Wire, text: string, params: unknown[]): Promise<QueryResult<T>> {
  const values = params.map(toText)
  wire.send('P', cstr(''), cstr(text), i16(0))
  wire.send(
    'B',
    cstr(''),
    cstr(''),
    i16(0),
    i16(values.length),
    ...values.flatMap((v) => (v === null ? [i32(-1)] : [i32(Buffer.byteLength(v)), Buffer.from(v, 'utf8')])),
    i16(0),
  )
  wire.send('D', Buffer.from('P'), cstr(''))
  wire.send('E', cstr(''), i32(0))
  wire.send('S')
  let columns: { name: string; oid: number }[] = []
  const rows: T[] = []
  let command = ''
  let error: ModuleDbError | null = null
  for (;;) {
    const m = await wire.next()
    if (m.type === 'T') {
      columns = []
      let o = 2
      for (let i = 0; i < m.body.readInt16BE(0); i++) {
        const end = m.body.indexOf(0, o)
        const name = m.body.toString('utf8', o, end)
        columns.push({ name, oid: m.body.readInt32BE(end + 7) })
        o = end + 19
      }
    } else if (m.type === 'D') {
      const row: Row = {}
      let o = 2
      for (const col of columns) {
        const len = m.body.readInt32BE(o)
        o += 4
        row[col.name] = len < 0 ? null : fromText(col.oid, m.body.toString('utf8', o, o + len))
        if (len > 0) o += len
      }
      rows.push(row as T)
    } else if (m.type === 'C') command = m.body.toString('utf8', 0, m.body.length - 1)
    else if (m.type === 'E') error = new ModuleDbError(errorFields(m.body))
    else if (m.type === 'Z') break
  }
  if (error) throw error
  const count = Number(command.split(' ').at(-1))
  return { rows, rowCount: Number.isInteger(count) ? count : null, command: command.split(' ')[0] ?? '' }
}

/** The module's database (default: the URL ee handed it). Nothing connects until the first query. */
export async function connectModuleDb(url: string = moduleDatabaseUrl()): Promise<ModuleDb> {
  const target = parseUrl(url)
  let wire: Wire | null = null
  let queue: Promise<unknown> = Promise.resolve()
  const conn = async () => {
    if (!wire || wire.closed) wire = await open(target)
    return wire
  }
  const exclusive = <T>(fn: () => Promise<T>): Promise<T> => {
    const result = queue.then(fn, fn)
    queue = result.catch(() => undefined)
    return result
  }
  return {
    query: <T = Row>(text: string, params: unknown[] = []) => exclusive(async () => run<T>(await conn(), text, params)),
    transaction: <T>(fn: (tx: Queryable) => Promise<T>) =>
      exclusive(async () => {
        const w = await conn()
        const tx: Queryable = { query: <R = Row>(text: string, params: unknown[] = []) => run<R>(w, text, params) }
        await run(w, 'BEGIN', [])
        try {
          const out = await fn(tx)
          await run(w, 'COMMIT', [])
          return out
        } catch (err) {
          if (!w.closed) await run(w, 'ROLLBACK', [])
          throw err
        }
      }),
    close: () =>
      exclusive(async () => {
        wire?.end()
        wire = null
      }),
  }
}
