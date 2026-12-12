import type { ModuleData } from './data'
import { bindOfficialHost } from './host'
import type { ModuleLlm } from './llm'
import type { OfficialModuleContext } from './module'
import type { ModulePeople } from './people'
import type { ModulePush } from './push'
import type { ToolContext, ToolPrincipal } from './tools'

/**
 * The official-module test kernel (plan/phase-module-repos.md §3 "module repo gate"): a module's
 * unit tests run against these doubles, never the core. `officialTestContext` builds a context whose
 * every service fails loud unless the test gives it (a test that needs the database says so);
 * `bindTestHost` installs the SDK host, so `toolError` throws a `TestToolError` carrying the code.
 */

/** What `toolError` throws under the test host: the code a real call would answer with. */
export class TestToolError extends Error {
  readonly code: string
  readonly details: Record<string, unknown> | undefined
  constructor(code: string, message: string, details?: Record<string, unknown>) {
    super(message)
    this.name = 'KernelError'
    this.code = code
    this.details = details
  }
}

/** The core's statuses for the SDK's refusal codes (src/lib/kernel/errors.ts PROBLEM_STATUS), for specs. */
const TEST_PROBLEM_STATUS: Record<string, number> = {
  permission_denied: 403,
  invalid_input: 400,
  not_configured: 409,
  no_person: 400,
  module_inactive: 403,
  module_switched_off: 409,
  approval_required: 403,
  data_not_found: 404,
  data_conflict: 409,
}

export function bindTestHost(): void {
  bindOfficialHost({
    toolError: (code, message, details) => new TestToolError(code, message, details),
    problemStatus: (code) => TEST_PROBLEM_STATUS[code] ?? 500,
  })
}

const missing = (what: string) => () => {
  throw new Error(`official test kernel: this test gave no ${what}`)
}

export type OfficialTestContextOptions = {
  moduleId: string
  /** Module ids switched on (default: none). */
  active?: string[] | ((moduleId: string) => boolean | Promise<boolean>)
  registry?: OfficialModuleContext['registry']['execute']
  ports?: Record<string, unknown>
  /** Collects emitted events here (default: an array the context returns). */
  events?: Array<{ type: string; payload: Record<string, unknown> | null }>
  data?: Partial<ModuleData>
  people?: Partial<ModulePeople>
  llm?: Partial<ModuleLlm>
  push?: Partial<ModulePush>
}

/** A context for one module's tests; also binds the test host. */
export function officialTestContext(o: OfficialTestContextOptions): OfficialModuleContext & {
  emitted: Array<{ type: string; payload: Record<string, unknown> | null }>
} {
  bindTestHost()
  const emitted = o.events ?? []
  const isActive = async (id: string) =>
    typeof o.active === 'function' ? o.active(id) : (o.active ?? []).includes(id)
  return {
    moduleId: o.moduleId,
    emitted,
    registry: { execute: o.registry ?? missing('registry') },
    activations: { get: isActive },
    ports: {
      get: async <T,>(name: string): Promise<T> => {
        if (!o.ports || !(name in o.ports)) throw new TestToolError('port_unavailable', `Port ${name} is not available in this test`)
        return o.ports[name] as T
      },
      // The test's ports never change provider.
      onChange: () => () => {},
    },
    events: {
      emit: async (type, payload) => {
        emitted.push({ type, payload })
      },
    },
    data: { db: o.data?.db ?? missing('data.db'), companyTables: o.data?.companyTables ?? missing('data.companyTables') },
    people: {
      members: o.people?.members ?? missing('people.members'),
      timeZone: o.people?.timeZone ?? missing('people.timeZone'),
      uiLocale: o.people?.uiLocale ?? missing('people.uiLocale'),
      asPerson: o.people?.asPerson ?? (async (_id, fn) => fn()),
    },
    llm: {
      chat: o.llm?.chat ?? missing('llm.chat'),
      onCompanyProvider: o.llm?.onCompanyProvider ?? (async (fn) => fn()),
      assertOutputScript: o.llm?.assertOutputScript ?? ((text) => text),
    },
    push: {
      toPerson: o.push?.toPerson ?? missing('push.toPerson'),
      hasDevice: o.push?.hasDevice ?? missing('push.hasDevice'),
      clear: o.push?.clear ?? missing('push.clear'),
    },
  }
}

/** A tool call's context, as a person (member by default). */
export function testToolContext(principal: Partial<ToolPrincipal> & { id: string }): ToolContext {
  return { principal: { kind: 'human', roles: ['member'], ...principal }, requestId: 'test-request' }
}

// ── appended (contacts on the SDK): doubles of the gateway's errors and the brain's principal ──

/** What the gateway throws when the company has no AI provider (recognised by `isLlmNotConfigured`). */
export class TestLlmNotConfiguredError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LlmNotConfiguredError'
  }
}

/** What the gateway throws on a provider's HTTP failure (recognised by `llmHttpStatus`). */
export class TestLlmHttpError extends Error {
  readonly status: number
  constructor(status: number, detail: string) {
    super(`LLM HTTP ${status}: ${detail}`)
    this.name = 'LlmHttpError'
    this.status = status
  }
}

/** The company brain acting for a person (the principal IS the person, via brain, with its agent id). */
export function testBrainPrincipal(person: { id: string; roles: string[] }, agentId: string): ToolPrincipal {
  return { id: person.id, kind: 'human', roles: [...person.roles], via: 'brain', agentId }
}

// An import in the appended part (append-only file); ES imports are hoisted.
import { bindPageHost, type PageHost } from './pages'

/**
 * A page host for a module's route and endpoint specs (pages.ts): `member` and `run` fail loud unless
 * the spec gives them; `errorReport` builds the one error shape the way the core does for a module's
 * own error (the person's sentence from `plain`, else a generic one; the agent half with the code —
 * a refusal's code, else the error's name — the message as the cause, and the spec's next steps).
 */
export function bindTestPageHost(o: Partial<PageHost> = {}): void {
  bindPageHost({
    member: o.member ?? missing('pageHost.member'),
    run: o.run ?? missing('pageHost.run'),
    errorReport:
      o.errorReport ??
      ((err, ctx) => {
        const e = err instanceof Error ? err : new Error(String(err))
        const code = typeof (e as Error & { code?: unknown }).code === 'string' && e.name === 'KernelError' ? (e as Error & { code: string }).code : e.name
        return {
          error: ctx.plain ? ctx.plain(err) : 'Something went wrong.',
          agent: {
            attempted: ctx.attempted,
            ...(ctx.tool ? { tool: ctx.tool } : {}),
            ...(ctx.input !== undefined ? { input: ctx.input } : {}),
            code,
            // A refusal's details, as the core's report carries them (src/lib/server/errors/report.ts detailsOf).
            ...(e instanceof TestToolError && e.details !== undefined ? { details: e.details } : {}),
            // The cause chain, as the core's report gives it (src/lib/server/errors/report.ts causeChain).
            cause: testCauseChain(e),
            // The spec's steps, then the reproduce step when a tool ran (the core's report adds it too).
            nextSteps: [
              ...(ctx.nextSteps ?? []),
              ...(ctx.tool ? [`Reproduce: \`ee tool run ${ctx.tool} --input '${JSON.stringify(ctx.input ?? {})}' --principal <owner-id>\`.`] : []),
            ],
          },
        }
      }),
  })
}
// ── appended (calendar on the SDK): page actions for route specs ─────────────────────────────────

// An import in the appended part (append-only file); ES imports are hoisted.
import { bindPageActions, type PageActions } from './pages'

/**
 * Page actions for a module's route specs (pages.ts `pageActions`, `pageRefusal`): `runAsClick` and `runAsPerson` fail
 * loud unless the spec gives it; `refusalReport` builds the refusal shape the way the core does
 * (the person's sentence; the agent half with what was attempted, the tool, input, cause and the
 * spec's next steps).
 */
export function bindTestPageActions(o: Partial<PageActions> = {}): void {
  bindPageActions({
    runAsClick: o.runAsClick ?? missing('pageActions.runAsClick'),
    runAsPerson: o.runAsPerson ?? missing('pageActions.runAsPerson'),
    refusalReport:
      o.refusalReport ??
      ((error, ctx) => ({
        error,
        agent: {
          attempted: ctx.attempted,
          ...(ctx.tool ? { tool: ctx.tool } : {}),
          ...(ctx.input !== undefined ? { input: ctx.input } : {}),
          ...(ctx.cause ? { cause: ctx.cause } : {}),
          nextSteps: [...(ctx.nextSteps ?? [])],
        },
      })),
  })
}

/** TEST ONLY: the module hub's test receipt key and origin (a byte copy of contracts/fixtures/module-hub-test-key.ts). */
export * from './u2/module-hub-test-key'

// ── wave 5 groundwork (messages/calls on the SDK, appended): intake, access, questions ──────────
// Imports of the appended part (append-only file); ES imports are hoisted.
import {
  canonicalAudience,
  planReconcile,
  type BrainItem,
  type BrainItemReport,
  type BrainReconcileDeps,
  type BrainSourceState,
  type ReconcileResult,
} from './brain-intake'
import type {
  AccessGrant,
  AccessGrantInput,
  AccessLevel,
  AccessResourceType,
  ModuleAccess,
} from './access'
import { TEAM_QUESTION_ERROR_NAME, type TeamQuestionErrorCode } from './questions'

/**
 * An in-memory brain intake for reporter specs (moved here from the core's
 * src/lib/server/brain/intake/test-intake.ts, which re-exports it): `reconcile` plans like the live
 * one (planReconcile) and applies the reports to `items`, so a spec can run a reporter's reconcile
 * twice and see the diff; `sent` holds every report.
 */
export function memoryBrainIntake() {
  const items = new Map<string, { version: number; deleted: boolean; item: BrainItem | null }>()
  const sent: BrainItemReport[] = []
  const reconcile = async (deps: BrainReconcileDeps): Promise<ReconcileResult> => {
    const prefix = `${deps.sourceModule}/${deps.sourceKind}/`
    const stored = new Map<string, BrainSourceState>()
    for (const [k, v] of items)
      if (k.startsWith(prefix))
        stored.set(k.slice(prefix.length), {
          version: v.version,
          deleted: v.deleted,
          audience: v.item ? canonicalAudience(v.item.audience) : { kind: 'owner' },
          ownerUserId: v.item?.ownerUserId ?? null,
        })
    const plan = planReconcile(stored, deps.desired)
    if (deps.prepare && plan.upserts.length > 0) await deps.prepare(plan.upserts.map((u) => u.source))
    const result: ReconcileResult = { upserts: 0, deletes: 0, unreadable: 0 }
    const del = (sourceId: string, version: number) => {
      sent.push({ op: 'delete', key: { sourceModule: deps.sourceModule, sourceKind: deps.sourceKind, sourceId }, version })
      items.set(prefix + sourceId, { version, deleted: true, item: null })
      result.deletes++
    }
    for (const { source, version } of plan.upserts) {
      const item = await deps.build(source, version)
      if (item) {
        sent.push({ op: 'upsert', item })
        items.set(prefix + source.sourceId, { version, deleted: false, item })
        result.upserts++
      } else {
        result.unreadable++
        const held = stored.get(source.sourceId)
        if (held && !held.deleted) del(source.sourceId, held.version + 1)
      }
    }
    for (const d of plan.deletes) del(d.sourceId, d.version)
    return result
  }
  return { items, sent, reconcile }
}

/** What `memoryAccess` refuses with: the core's AccessError shape (name, code). */
export class TestAccessError extends Error {
  constructor(
    readonly code: 'forbidden' | 'invalid_grant' | 'unknown_resource_type' | 'invalid_chain',
    message: string,
  ) {
    super(message)
    this.name = 'AccessError'
  }
}

const RANK: Record<AccessLevel, number> = { view: 1, edit: 2, manage: 3 }

/**
 * An in-memory double of `ctx.access` for module specs (flat resources: no folder chains, no
 * participant-only folders): owner/admin manage everything of a registered type; anyone else holds
 * the strongest grant to them, a group of theirs or the company; listGrants needs view, setGrants
 * manage, initializeGrants refuses once a resource has grants; a resource exists when its type's
 * resolver says so. `audit` collects every grant change. The production rules are the core's.
 */
export function memoryAccess(init: {
  users: Record<string, 'owner' | 'admin' | 'member'>
  groups?: Record<string, string[]>
  grants?: AccessGrant[]
}): ModuleAccess & { grants: AccessGrant[]; audit: Array<{ type: 'access.grants_set'; principalId: string; resourceType: AccessResourceType; resourceId: string }> } {
  const resolvers = new Map<AccessResourceType, (id: string) => Promise<boolean>>()
  const groups = init.groups ?? {}
  const s = {
    grants: [...(init.grants ?? [])],
    audit: [] as Array<{ type: 'access.grants_set'; principalId: string; resourceType: AccessResourceType; resourceId: string }>,
  }
  const exists = async (t: AccessResourceType, id: string) => (await resolvers.get(t)?.(id)) ?? false
  const level = async (userId: string, t: AccessResourceType, id: string): Promise<AccessLevel | null> => {
    const role = init.users[userId]
    if (!role || !(await exists(t, id))) return null
    if (role === 'owner' || role === 'admin') return 'manage'
    const mine = Object.entries(groups).filter(([, members]) => members.includes(userId)).map(([g]) => g)
    let best: AccessLevel | null = null
    for (const g of s.grants) {
      if (g.resourceType !== t || g.resourceId !== id) continue
      const held =
        g.subject.kind === 'company' ||
        (g.subject.kind === 'user' && g.subject.userId === userId) ||
        (g.subject.kind === 'group' && mine.includes(g.subject.groupId))
      if (held && (best === null || RANK[g.level] > RANK[best])) best = g.level
    }
    return best
  }
  const can = async (u: string, t: AccessResourceType, id: string, wanted: AccessLevel) => {
    const have = await level(u, t, id)
    return have !== null && RANK[have] >= RANK[wanted]
  }
  const replace = (actorId: string, t: AccessResourceType, id: string, grants: readonly AccessGrantInput[]) => {
    const next = grants.map((g) => ({ resourceType: t, resourceId: id, subject: g.subject, level: g.level }))
    s.grants = [...s.grants.filter((g) => !(g.resourceType === t && g.resourceId === id)), ...next]
    s.audit.push({ type: 'access.grants_set', principalId: actorId, resourceType: t, resourceId: id })
    return next
  }
  return Object.assign(s, {
    canAccess: (u: string, t: AccessResourceType, id: string, wanted: AccessLevel) => can(u, t, id, wanted),
    canAccessMany: async (u: string, t: AccessResourceType, ids: readonly string[], wanted: AccessLevel) => {
      const out = new Set<string>()
      for (const id of ids) if (await can(u, t, id, wanted)) out.add(id)
      return out
    },
    listGrants: async (a: string, t: AccessResourceType, id: string) => {
      if (!(await can(a, t, id, 'view'))) throw new TestAccessError('forbidden', "You don't have access to this.")
      return s.grants.filter((g) => g.resourceType === t && g.resourceId === id)
    },
    setGrants: async (a: string, t: AccessResourceType, id: string, grants: readonly AccessGrantInput[]) => {
      if (!(await can(a, t, id, 'manage'))) throw new TestAccessError('forbidden', 'Only people who manage this can change who has access.')
      return replace(a, t, id, grants)
    },
    initializeGrants: async (c: string, t: AccessResourceType, id: string, grants: readonly AccessGrantInput[]) => {
      if (!init.users[c]) throw new TestAccessError('forbidden', 'Unknown creator.')
      if (!(await exists(t, id))) throw new TestAccessError('forbidden', 'No such resource.')
      if (s.grants.some((g) => g.resourceType === t && g.resourceId === id))
        throw new TestAccessError('forbidden', 'This already has grants; only people who manage it can change them.')
      return replace(c, t, id, grants)
    },
    grantsOn: async (targets: ReadonlyArray<{ resourceType: AccessResourceType; resourceId: string }>) =>
      s.grants.filter((g) => targets.some((t) => t.resourceType === g.resourceType && t.resourceId === g.resourceId)),
    registerResourceResolver: async (t: AccessResourceType, resolve: (id: string) => Promise<boolean>) => {
      resolvers.set(t, resolve)
    },
    errorCode: (err: unknown) => (err instanceof TestAccessError ? err.code : null),
  })
}

/** A team-question refusal as the core's questions.* tools throw it (name and code): `teamQuestionErrorCode` reads it. */
export class TestTeamQuestionError extends Error {
  constructor(
    readonly code: TeamQuestionErrorCode,
    message: string,
  ) {
    super(message)
    this.name = TEAM_QUESTION_ERROR_NAME
  }
}
// ── appended (brand on the SDK) ────────────────────────────────────────────────────────────────

/** What the gateway throws when the provider did not answer in time (recognised by `isLlmTimeout`). */
export class TestLlmTimeoutError extends Error {
  readonly timeoutMs: number
  constructor(timeoutMs: number, what = 'LLM request') {
    super(`${what} timed out after ${timeoutMs}ms`)
    this.name = 'LlmTimeoutError'
    this.timeoutMs = timeoutMs
  }
}

// An import in the appended part (append-only file); ES imports are hoisted.
import type { ToolDescriptor as SdkToolDescriptor } from './tools'

/**
 * A registry for a module's tool specs (brand on the SDK): what the core's KernelRegistry checks before
 * and after a handler, in its order and with its refusal codes — the module switched on
 * (`module_inactive`), a role the tool allows (`permission_denied`), the approval gate for the tools
 * `gated` names (`approval_required`; every other call passes, as with an auto-approving policy),
 * the input against its schema (`invalid_input`, details `{ tool, issues }`), and the output contract.
 * No audit, events or VCS: a spec that needs those runs in the core.
 */
/** Which modules are switched on, for a TestToolRegistry (off until set, as the kernel's store). */
export class TestActivations {
  private readonly on = new Set<string>()
  async set(moduleId: string, active: boolean): Promise<void> {
    if (active) this.on.add(moduleId)
    else this.on.delete(moduleId)
  }
  async get(moduleId: string): Promise<boolean> {
    return this.on.has(moduleId)
  }
}

export class TestToolRegistry {
  private readonly tools = new Map<string, SdkToolDescriptor>()
  /** Each successful non-read call's activity sentence, in order (what the kernel's audit event carries). */
  readonly activities: string[] = []
  readonly activations: TestActivations
  constructor(private readonly opts: { gated?: ReadonlySet<string>; activations?: TestActivations } = {}) {
    this.activations = opts.activations ?? new TestActivations()
  }

  register(descriptor: SdkToolDescriptor): void {
    if (this.tools.has(descriptor.name)) throw new Error(`tool ${descriptor.name} is registered twice`)
    this.tools.set(descriptor.name, descriptor)
  }

  async execute(name: string, input: unknown, ctx: ToolContext): Promise<unknown> {
    const d = this.tools.get(name)
    if (!d) throw new TestToolError('unknown_tool', `unknown tool: ${name}`)
    if (!(await this.activations.get(d.module))) throw new TestToolError('module_inactive', `module ${d.module} is not active (tool ${name})`, { module: d.module })
    if (!d.permission.roles.some((r) => ctx.principal.roles.includes(r)))
      throw new TestToolError('permission_denied', `principal ${ctx.principal.id} lacks a role for ${name}`)
    if (d.auditClass !== 'read' && this.opts.gated?.has(name)) throw new TestToolError('approval_required', `tool ${name} requires approval`)
    const parsed = d.inputSchema.safeParse(input)
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
      throw new TestToolError('invalid_input', `invalid input for tool ${name}: ${issues.map((i) => `${i.path}: ${i.message}`).join('; ')}`, { tool: name, issues })
    }
    let out = await d.handler(ctx, parsed.data)
    if (d.outputSchema) {
      const checked = d.outputSchema.safeParse(out)
      if (!checked.success) throw new TestToolError('invalid_output', `invalid output for tool ${name}: ${checked.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`)
      out = checked.data
    }
    if (d.auditClass !== 'read' && d.activity) this.activities.push(d.activity(parsed.data, out))
    return out
  }
}

// ── drive step 2 (appended): a blob store on disk for specs (blobs.ts) ─────────────────────────
import { createHash as blobHash, createHmac as blobHmac, randomUUID as blobUuid } from 'node:crypto'
import { createReadStream as blobReadStream } from 'node:fs'
import { mkdir as blobMkdir, readdir as blobReaddir, readFile as blobReadFile, rename as blobRename, rm as blobRm, stat as blobStat, utimes as blobUtimes, writeFile as blobWriteFile } from 'node:fs/promises'
import { join as blobJoin } from 'node:path'
import { STAGING_DIR, type ModuleBlobs, type StagedBlob, type StagingBlobStore, type ViewScope } from './blobs'

const BLOB_SHA = /^[0-9a-f]{64}$/

/**
 * A blob store under `root` for specs: content-addressed like the core's (<root>/blobs/aa/bb/<sha256 of
 * the plaintext>, the same layout), re-put refreshes its time, staging under <root>/staging), but **plain**: the double never
 * seals. `_key` is accepted so a spec can pass the key it passed the core's store before; it is
 * ignored. Sealing at rest is the host's and is tested in the core (src/lib/server/drive-files).
 */
export function diskBlobStore(root: string, _key?: Uint8Array): StagingBlobStore {
  const pathOf = (sha: string) => {
    if (!BLOB_SHA.test(sha)) throw new Error(`not a sha256: ${sha}`)
    return blobJoin(root, 'blobs', sha.slice(0, 2), sha.slice(2, 4), sha)
  }
  const exists = async (path: string) => {
    try {
      await blobStat(path)
      return true
    } catch {
      return false
    }
  }
  const write = async (sha: string, bytes: Uint8Array) => {
    const path = pathOf(sha)
    if (await exists(path)) {
      const now = new Date()
      await blobUtimes(path, now, now)
      return false
    }
    await blobMkdir(blobJoin(root, 'blobs', sha.slice(0, 2), sha.slice(2, 4)), { recursive: true })
    const tmp = `${path}.${blobUuid()}.tmp`
    await blobWriteFile(tmp, bytes)
    await blobRename(tmp, path)
    return true
  }
  const store: StagingBlobStore = {
    async put(bytes) {
      const sha256 = blobHash('sha256').update(bytes).digest('hex')
      return { sha256, size: bytes.byteLength, created: await write(sha256, bytes) }
    },
    async get(sha) {
      return new Uint8Array(await blobReadFile(pathOf(sha)))
    },
    async *stream(sha) {
      for await (const chunk of blobReadStream(pathOf(sha))) yield new Uint8Array(chunk as Buffer)
    },
    has: async (sha) => exists(pathOf(sha)),
    async remove(sha) {
      await blobRm(pathOf(sha), { force: true })
    },
    async list() {
      const out: Array<{ sha256: string; modifiedAt: Date }> = []
      const base = blobJoin(root, 'blobs')
      const ls = async (dir: string) => {
        try {
          return await blobReaddir(dir)
        } catch {
          return [] as string[]
        }
      }
      for (const a of await ls(base))
        for (const b of await ls(blobJoin(base, a)))
          for (const f of await ls(blobJoin(base, a, b))) {
            if (!BLOB_SHA.test(f)) continue
            out.push({ sha256: f, modifiedAt: (await blobStat(blobJoin(base, a, b, f))).mtime })
          }
      return out
    },
    async removeIfOlderThan(sha, before) {
      const path = pathOf(sha)
      try {
        if ((await blobStat(path)).mtime >= before) return false
      } catch {
        return false
      }
      await blobRm(path, { force: true })
      return true
    },
    async stage(source) {
      // Streamed to the part file chunk by chunk, as the core's store does (memory stays flat).
      const hash = blobHash('sha256')
      let size = 0
      const dir = blobJoin(root, STAGING_DIR)
      await blobMkdir(dir, { recursive: true })
      const part = blobJoin(dir, `${blobUuid()}.part`)
      await blobWriteFile(part, new Uint8Array(0))
      try {
        for await (const c of source) {
          hash.update(c)
          size += c.byteLength
          await blobAppendFile(part, c)
        }
      } catch (err) {
        // A body that broke off leaves nothing staged (the core's store removes its part file too).
        await blobRm(part, { force: true })
        throw err
      }
      const sha256 = hash.digest('hex')
      // Read back only when committed or read (the core's store moves the part file, never buffers it).
      let done = false
      const staged: StagedBlob = {
        sha256,
        size,
        async commit() {
          if (done) throw new Error('staged blob already committed or discarded')
          done = true
          const created = await write(sha256, new Uint8Array(await blobReadFile(part)))
          await blobRm(part, { force: true })
          return { created }
        },
        read: async () => new Uint8Array(await blobReadFile(part)),
        async discard() {
          done = true
          await blobRm(part, { force: true })
        },
      }
      return staged
    },
  }
  return store
}

/**
 * `ctx.blobs` for specs, rooted at `root` (stores are diskBlobStore doubles; areas are sub-folders).
 * Sealing is a no-op; view tokens are HMAC-signed with a fixed test secret; the storage admin is
 * whatever the spec passes, else a loud failure.
 */
export function testBlobs(root: string, o: { storageAdmin?: ModuleBlobs['storageAdmin'] } = {}): ModuleBlobs {
  const secret = 'test-kernel view tokens'
  const sign = (body: string) => blobHmac('sha256', secret).update(body).digest('base64url')
  const viewTokens: ModuleBlobs['viewTokens'] = {
    ttlMs: 60 * 60 * 1000,
    mint: (scope: ViewScope, now: number) => {
      const body = Buffer.from(JSON.stringify({ ...scope, expiresAt: now + 60 * 60 * 1000 })).toString('base64url')
      return `${body}.${sign(body)}`
    },
    read: (token, now) => {
      const [body, sig] = token.split('.')
      if (!body || !sig || sign(body) !== sig) return null
      const v = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as ViewScope & { expiresAt: number }
      return v.expiresAt > now ? v : null
    },
    url: (scope, now = Date.now()) => `/api/drive/view/${viewTokens.mint(scope, now)}/${encodeURIComponent(scope.fileName)}`,
    headers: () => ({ 'cache-control': 'private, no-store' }),
  }
  return {
    storageDir: () => root,
    driveStore: () => diskBlobStore(root),
    areaStore: (area) => diskBlobStore(blobJoin(root, area)),
    diskAreaStore: (area) => diskBlobStore(blobJoin(root, area)),
    sealPlainBlobs: async () => ({ sealed: 0, alreadySealed: 0, state: 'sealed' }),
    storageAdmin:
      o.storageAdmin ??
      (() => {
        throw new Error('testBlobs: no storage admin in this test (pass storageAdmin)')
      }),
    viewTokens,
  }
}

// ── drive on the SDK (appended): ee app previews over a fake transport, and D11's human rule ────
import { PREVIEW_BUSY, type ModuleHosting, type ModulePreviews, type PreviewFailure, type PreviewView } from './hosting'
import { toolError as hostToolError } from './tools'

/** One fake ee answer (the core's EeTransport): what the control socket would answer. */
export type EePreviewTransport = (method: string, path: string, body?: unknown) => Promise<{ status: number; data: unknown }>

const EE_UNAVAILABLE = 'TestEeUnavailable'
const EE_REFUSED = 'TestEeRefused'

/** What a transport throws when there is no ee (the core's SubstrateUnavailableError). */
export function eeUnavailableError(detail: string): Error {
  const err = new Error(`this eigenEnterprise is not running under ee (${detail})`)
  err.name = EE_UNAVAILABLE
  return err
}

/**
 * ee's previews over a fake transport, parsed as the core's ee client parses them: a 4xx/5xx is ee's
 * refusal (`server`, its detail), PREVIEW_BUSY with the running preview is `busy`, a transport
 * that throws `eeUnavailableError` is `unavailable`.
 */
export function eePreviewDouble(transport: EePreviewTransport): ModulePreviews {
  const refused = (status: number, message: string, running?: PreviewView) =>
    Object.assign(new Error(message), { name: EE_REFUSED, status, running })
  const call = async <T>(method: string, path: string, body?: unknown): Promise<T> => {
    const { status, data } = await transport(method, path, body)
    if (status >= 400) {
      const problem = data as { detail?: string; type?: string; running?: PreviewView } | null
      if (problem?.type === PREVIEW_BUSY) {
        if (!problem.running) throw refused(status, `ee answered ${PREVIEW_BUSY} without the running preview`)
        throw refused(status, problem.detail ?? `another preview is running: ${problem.running.folderName}`, problem.running)
      }
      throw refused(status, problem?.detail ?? `HTTP ${status}`)
    }
    return data as T
  }
  return {
    startPreview: (i) => call('POST', '/v1/previews', i),
    previews: () => call('GET', '/v1/previews'),
    preview: (id) => call('GET', `/v1/previews/${encodeURIComponent(id)}`),
    previewSeen: (id) => call('POST', `/v1/previews/${encodeURIComponent(id)}/seen`, {}),
    stopPreview: (id, i) => call('DELETE', `/v1/previews/${encodeURIComponent(id)}`, i),
    failureOf: (err): PreviewFailure => {
      if (!(err instanceof Error)) return null
      if (err.name === EE_UNAVAILABLE) return { kind: 'unavailable' }
      if (err.name !== EE_REFUSED) return null
      const e = err as Error & { status: number; running?: PreviewView }
      return e.running ? { kind: 'busy', running: e.running } : { kind: 'server', status: e.status, message: e.message }
    },
  }
}

/**
 * D11's rule as the host's `requireHuman` keeps it: the person at their own keyboard (a human
 * principal, not the brain acting for them) gets `human:<id>`; anyone else `permission_denied`.
 */
export function testRequireHuman(): Pick<ModuleHosting, 'requireHuman'> {
  return {
    requireHuman: (ctx, tool, where = 'Settings → Hosting') => {
      if (ctx.principal.kind !== 'human' || ctx.principal.via !== undefined)
        throw hostToolError('permission_denied', `${tool} changes this server; only a human can do that (ask the owner to do it in ${where})`)
      return `human:${ctx.principal.id}`
    },
  }
}

// An import in the appended part (append-only file): the staging double streams to its part file.
import { appendFile as blobAppendFile } from 'node:fs/promises'

/** The error's message and its causes', newest first, joined as the core's report joins them (at most four). */
function testCauseChain(err: Error): string {
  const parts: string[] = []
  let cur: unknown = err
  for (let i = 0; i < 4 && cur instanceof Error; i++) {
    parts.push(cur.message)
    cur = cur.cause
  }
  return parts.join(' ← ')
}
