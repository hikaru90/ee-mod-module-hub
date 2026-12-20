import type { ModuleData } from './data'
import { moduleServicePrincipal, type ModuleDeliveredEvent } from './events'
import { bindOfficialHost } from './host'
import type { ModuleLlm } from './llm'
import type { OfficialModuleContext, RegistryCall } from './module'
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

// ── CRM groundwork (appended): an in-memory interaction ledger ────────────────────────────────────
import {
  INTERACTION_SUMMARY_MAX_KEYS,
  INTERACTION_SUMMARY_MAX_TERMS,
  parseInteractionReport,
  normalizeInteractionAddress,
  type HostInteractions,
  type Interaction,
  type InteractionKeySummary,
  type InteractionsBackfill,
  type InteractionSummary,
} from './interactions'
import { domainToUnicode } from 'node:url'

/**
 * An in-memory interaction ledger (the semantics of $lib/server/interactions): reports are validated
 * and upserted per (module, sourceId), an opted-out member's are skipped, `list` pages newest first,
 * `summary` counts exchanges as the core does. `optOut(userId)` stands in for the member's switch;
 * `recorded` holds the ids a live ledger would have emitted `interactions.recorded` for (none for a backfill's).
 */
export function memoryInteractions(options: {
  /** The SDK's `normalizeDomain` (`eigen-sdk/official/hostname`, needs `tldts`): needed only to ask `summaryOf` by domain. */
  normalizeDomain?: (value: string) => string
} = {}): HostInteractions & {
  rows: Map<string, Interaction>
  optedOut: Set<string>
  recorded: string[]
  backfills: Map<string, InteractionsBackfill>
  optOut(userId: string): void
} {
  const rows = new Map<string, Interaction>()
  const optedOut = new Set<string>()
  const recorded: string[] = []
  const backfills = new Map<string, InteractionsBackfill>()
  let seq = 0
  const key = (moduleId: string, sourceId: string) => `${moduleId}\u0000${sourceId}`
  const touches = (i: Interaction, wanted: Set<string>) => i.participants.some((p) => wanted.has(p.address))
  const newestFirst = (a: Interaction, b: Interaction) => b.occurredAt.getTime() - a.occurredAt.getTime() || b.id.localeCompare(a.id)
  const addressesOf = (list: string[]) => new Set(list.map((a) => normalizeInteractionAddress(a)).filter((a): a is string => a !== null))
  return {
    rows,
    optedOut,
    recorded,
    backfills,
    optOut(userId) {
      optedOut.add(userId)
      for (const [k, r] of rows) if (r.memberUserId === userId) rows.delete(k)
    },
    async report(moduleId, reports, options) {
      const list = (Array.isArray(reports) ? reports : [reports]).map(parseInteractionReport)
      let stored = 0
      let skipped = 0
      for (const r of list) {
        if (r.memberUserId !== null && optedOut.has(r.memberUserId)) {
          skipped++
          continue
        }
        const k = key(moduleId, r.sourceId)
        const held = rows.get(k)
        const id = held?.id ?? `interaction-${String(++seq).padStart(6, '0')}`
        rows.set(k, { id, sourceModule: moduleId, ...r, participants: r.participants.map((p) => ({ ...p })) })
        if (!held && options?.backfill !== true) recorded.push(id)
        stored++
      }
      return { stored, skipped }
    },
    async withdraw(moduleId, sourceIds) {
      let removed = 0
      for (const id of typeof sourceIds === 'string' ? [sourceIds] : sourceIds) if (rows.delete(key(moduleId, id))) removed++
      return { removed }
    },
    provideBackfill(moduleId, backfill) {
      if (backfills.has(moduleId)) throw new Error(`module ${moduleId} already provides an interactions backfill`)
      backfills.set(moduleId, backfill)
      return () => {
        if (backfills.get(moduleId) === backfill) backfills.delete(moduleId)
      }
    },
    async list(q) {
      const wanted = addressesOf(q.addresses)
      const limit = q.limit ?? 50
      const all = [...rows.values()]
        .filter((i) => touches(i, wanted))
        .filter((i) => !q.kinds || q.kinds.includes(i.sourceKind))
        .filter((i) => !q.since || i.occurredAt >= q.since)
        .filter((i) => !q.until || i.occurredAt < q.until)
        .sort(newestFirst)
      const start = q.cursor ? all.findIndex((i) => i.id === q.cursor) + 1 : 0
      const items = all.slice(start, start + limit)
      return { items, next: start + limit < all.length ? (items.at(-1)?.id ?? null) : null }
    },
    async summary(addresses, now = new Date()) {
      return [...addressesOf(addresses)].map((address): InteractionSummary => ({
        address,
        ...aggregate([...rows.values()].filter((i) => i.participants.some((p) => p.address === address)), now),
      }))
    },
    async summaryOf(keys, now = new Date()) {
      if (keys.length === 0) throw new Error('Name at least one key.')
      if (keys.length > INTERACTION_SUMMARY_MAX_KEYS) throw new Error(`At most ${INTERACTION_SUMMARY_MAX_KEYS} keys at once.`)
      const seen = new Set<string>()
      let terms = 0
      const checked = keys.map((k) => {
        if (k.key.length === 0 || k.key.length > 200) throw new Error('Every key is 1–200 characters.')
        if (seen.has(k.key)) throw new Error(`The key "${k.key}" is asked twice.`)
        seen.add(k.key)
        const addresses = new Set<string>()
        for (const a of k.addresses ?? []) {
          const n = normalizeInteractionAddress(a)
          if (n === null) throw new Error(`"${a}" is not an email address.`)
          addresses.add(n)
        }
        const domains = new Set<string>()
        for (const d of k.domains ?? []) {
          if (!options.normalizeDomain) throw new Error('memoryInteractions: pass { normalizeDomain } (eigen-sdk/official/hostname) to ask summaryOf by domain')
          const n = options.normalizeDomain(d)
          if (isFreeMailDomain(n)) throw new Error(`${n} is a free-mail domain: it never identifies an organisation.`)
          domains.add(n)
        }
        if (addresses.size + domains.size === 0) throw new Error(`The key "${k.key}" names no address and no domain.`)
        terms += addresses.size + domains.size
        if (terms > INTERACTION_SUMMARY_MAX_TERMS) throw new Error(`At most ${INTERACTION_SUMMARY_MAX_TERMS} addresses and domains at once.`)
        return { key: k.key, addresses, domains: [...domains].flatMap((d) => [d, domainToUnicode(d)].filter((h) => h.length > 0)) }
      })
      const hostOf = (address: string) => address.slice(address.lastIndexOf('@') + 1)
      const matches = (c: (typeof checked)[number], address: string) =>
        c.addresses.has(address) || c.domains.some((d) => hostOf(address) === d || hostOf(address).endsWith(`.${d}`))
      return checked.map((c): InteractionKeySummary => ({
        key: c.key,
        ...aggregate([...rows.values()].filter((i) => i.participants.some((p) => matches(c, p.address))), now),
      }))
    },
    async isOptedOut(userId) {
      return optedOut.has(userId)
    },
  }
  /** The summary columns of these interactions at `now` (exchanges counted once; members once per member). */
  function aggregate(mine: Interaction[], now: Date): Omit<InteractionSummary, 'address'> {
    const day = 86_400_000
    const past = mine.filter((i) => i.occurredAt <= now)
    const exchange = (i: Interaction) => (i.exchangeId === null ? i.id : `${i.sourceKind}:${i.exchangeId}`)
    const distinct = (list: Interaction[]) => new Set(list.map(exchange)).size
    const future = mine.filter((i) => i.occurredAt > now && i.sourceKind === 'meeting').sort((a, b) => a.occurredAt.getTime() - b.occurredAt.getTime())
    const byMember = new Map<string, Interaction[]>()
    for (const i of past) if (i.memberUserId) byMember.set(i.memberUserId, [...(byMember.get(i.memberUserId) ?? []), i])
    return {
      lastInteractionAt: past.sort(newestFirst)[0]?.occurredAt ?? null,
      nextMeetingAt: future[0]?.occurredAt ?? null,
      last30Days: distinct(past.filter((i) => i.occurredAt.getTime() > now.getTime() - 30 * day)),
      last90Days: distinct(past.filter((i) => i.occurredAt.getTime() > now.getTime() - 90 * day)),
      inbound: distinct(past.filter((i) => i.direction === 'inbound')),
      outbound: distinct(past.filter((i) => i.direction === 'outbound')),
      internal: distinct(past.filter((i) => i.direction === 'internal')),
      meetings: distinct(past.filter((i) => i.direction === 'meeting')),
      members: [...byMember]
        .map(([memberUserId, list]) => ({ memberUserId, count: distinct(list), lastAt: list.sort(newestFirst)[0]!.occurredAt }))
        .sort((a, b) => b.count - a.count || b.lastAt.getTime() - a.lastAt.getTime() || a.memberUserId.localeCompare(b.memberUserId)),
    }
  }
}

// ── appended (CRM groundwork): driving an event subscription in a module's own spec ─────────────

/**
 * Calls the module's handler for `event.type` as the host does (the delivered envelope, the
 * context, the module's own call), so a spec can drive `definition.events` directly. Throws when
 * the definition does not subscribe to the type.
 */
export async function deliverTestEvent<Ctx extends OfficialModuleContext>(
  definition: { events?: Record<string, (event: ModuleDeliveredEvent, ctx: Ctx, call: RegistryCall) => void | Promise<void>> },
  ctx: Ctx,
  event: Partial<ModuleDeliveredEvent> & { type: string; payload: unknown },
): Promise<void> {
  const handler = definition.events?.[event.type]
  if (!handler) throw new Error(`deliverTestEvent: module ${ctx.moduleId} does not subscribe to ${event.type}`)
  const delivered: ModuleDeliveredEvent = {
    id: event.id ?? '00000000-0000-4000-8000-000000000001',
    ts: event.ts ?? new Date().toISOString(),
    type: event.type,
    principalId: event.principalId ?? null,
    source: event.source ?? null,
    payload: event.payload,
  }
  await handler(delivered, ctx, { principal: moduleServicePrincipal(ctx.moduleId), requestId: `event:${delivered.id}:1` })
}

// ── CRM (appended, coreApi 1.6.0): an in-memory company brain's entity identifiers ───────────────
import {
  BRAIN_ENSURABLE_KINDS,
  BRAIN_ENSURE_MAX_IDENTIFIERS,
  BRAIN_ENSURE_TEXT_MAX,
  BRAIN_IDENTIFIER_ENTITY_KIND,
  BrainEntityConflictError,
  isBrainIdentifierKind,
  isFreeMailDomain,
  normalizeEmailAddress,
  type BrainEnsuredEntity,
  type BrainEntityIdentifier,
  type BrainEntityRef,
  type BrainIdentifierKind,
  type HostBrainEntities,
} from './brain-intake'

/** One entity of memoryBrainEntities. */
export type MemoryBrainEntity = { id: string; kind: string; label: string; memberUserId: string | null; canonicalKey: string; mentions: number }

/**
 * An in-memory `ctx.brainEntities` (the semantics of $lib/server/brain/graph/identifiers.ts and
 * ensure.ts): one identifier keys one entity; an address keys a person, a domain an organisation; a
 * free-mail domain is refused; `ensure` finds by identifier (a member's address: the member's entity),
 * else by its structural key, else creates — and refuses identifiers that key two entities with
 * BrainEntityConflictError. `normalizeDomain` is the SDK's (`eigen-sdk/official/hostname`, which needs
 * `tldts`; the test kernel does not import it). `add` seeds an entity as the brain's intake would have.
 */
export function memoryBrainEntities(options: {
  normalizeDomain: (value: string) => string
  /** Human members (their sign-in address keys their person entity). */
  members?: ReadonlyArray<{ userId: string; name: string; email: string }>
}): HostBrainEntities & {
  entities: Map<string, MemoryBrainEntity>
  /** `<kind>:<value>` → the identifier (with its entity id). */
  identifiers: Map<string, BrainEntityIdentifier & { entityId: string }>
  add(entity: { kind: string; label: string; memberUserId?: string | null; identifiers?: Array<{ kind: BrainIdentifierKind; value: string }> }): MemoryBrainEntity
} {
  const entities = new Map<string, MemoryBrainEntity>()
  const identifiers = new Map<string, BrainEntityIdentifier & { entityId: string }>()
  let seq = 0
  const lookup = (kind: BrainIdentifierKind, value: string) => (kind === 'email' ? normalizeEmailAddress(value) : options.normalizeDomain(value))
  const stored = (kind: BrainIdentifierKind, value: string) => {
    const v = lookup(kind, value)
    if (kind === 'domain' && isFreeMailDomain(v)) throw new Error(`${v} is a free-mail domain: it never identifies an organisation.`)
    return v
  }
  const idsOf = (entityId: string): BrainEntityIdentifier[] =>
    [...identifiers.values()]
      .filter((i) => i.entityId === entityId)
      .sort((a, b) => a.kind.localeCompare(b.kind) || a.value.localeCompare(b.value))
      .map(({ entityId: _e, ...i }) => i)
  const holder = (kind: BrainIdentifierKind, value: string) => {
    const held = identifiers.get(`${kind}:${value}`)
    return held ? entities.get(held.entityId)! : null
  }
  const keep = (entityId: string, kind: BrainIdentifierKind, value: string, source: string, addedBy: string | null) => {
    const row = { entityId, kind, value, source, addedBy, createdAt: new Date().toISOString() }
    identifiers.set(`${kind}:${value}`, row)
    return row
  }
  const create = (e: { kind: string; label: string; memberUserId: string | null; canonicalKey: string }) => {
    const entity: MemoryBrainEntity = { id: `entity-${String(++seq).padStart(6, '0')}`, mentions: 0, ...e }
    entities.set(entity.id, entity)
    return entity
  }
  const ref = (e: MemoryBrainEntity): BrainEntityRef => ({ id: e.id, kind: e.kind, label: e.label, memberUserId: e.memberUserId, mentions: e.mentions, identifiers: idsOf(e.id) })
  const memberEntity = (m: { userId: string; name: string; email: string }) => {
    const found = [...entities.values()].find((e) => e.memberUserId === m.userId)
    if (found) return found
    const entity = create({ kind: 'person', label: /[\p{L}\p{N}]/u.test(m.name) ? m.name : m.email, memberUserId: m.userId, canonicalKey: `member:${m.userId}` })
    const address = normalizeEmailAddress(m.email)
    if (!identifiers.has(`email:${address}`)) keep(entity.id, 'email', address, 'member', null)
    return entity
  }
  return {
    entities,
    identifiers,
    add(e) {
      const entity = create({ kind: e.kind, label: e.label, memberUserId: e.memberUserId ?? null, canonicalKey: `seed:${seq + 1}` })
      for (const id of e.identifiers ?? []) {
        const value = stored(id.kind, id.value)
        if (identifiers.has(`${id.kind}:${value}`)) throw new Error(`memoryBrainEntities.add: the ${id.kind} ${value} keys another entity already`)
        keep(entity.id, id.kind, value, 'intake', null)
      }
      return entity
    },
    async entityByIdentifier(_readerId, kind, value) {
      const e = holder(kind, lookup(kind, value))
      return e ? ref(e) : null
    },
    async attachIdentifier(moduleId, entityId, kind, value, opts) {
      const v = stored(kind, value)
      const entity = entities.get(entityId)
      if (!entity) throw new Error(`No company-brain entity ${entityId}`)
      const takes = BRAIN_IDENTIFIER_ENTITY_KIND[kind]
      if (entity.kind !== takes) throw new Error(`A ${kind} keys a ${takes}, and "${entity.label}" is a ${entity.kind}.`)
      const held = identifiers.get(`${kind}:${v}`)
      if (held && held.entityId !== entityId) {
        const err = new Error(`The ${kind} ${v} already belongs to "${entities.get(held.entityId)?.label}" (${held.entityId}).`)
        err.name = 'IdentifierTakenError'
        throw err
      }
      const { entityId: _e, ...row } = held ?? keep(entityId, kind, v, `module:${moduleId}`, opts.by)
      return row
    },
    async ensure(moduleId, input, opts): Promise<BrainEnsuredEntity> {
      if (!(BRAIN_ENSURABLE_KINDS as readonly string[]).includes(input.kind)) throw new Error(`A module ensures a ${BRAIN_ENSURABLE_KINDS.join(', ')}; not "${String(input.kind)}".`)
      const label = input.label.trim()
      if (label.length === 0 || label.length > BRAIN_ENSURE_TEXT_MAX || !/[\p{L}\p{N}]/u.test(label)) throw new Error(`An entity's label is 1–${BRAIN_ENSURE_TEXT_MAX} characters with a letter or digit.`)
      let canonicalKey: string
      const wanted = new Map<string, { kind: BrainIdentifierKind; value: string }>()
      if (input.kind === 'deal') {
        if (input.identifiers.length > 0) throw new Error('No identifier keys a deal: give its `ref` (your own id of it) and no identifiers.')
        const r = (input.ref ?? '').trim()
        if (r.length === 0 || r.length > BRAIN_ENSURE_TEXT_MAX) throw new Error(`A deal needs its \`ref\` (1–${BRAIN_ENSURE_TEXT_MAX} characters): your own id of it.`)
        canonicalKey = `module:${moduleId}:${r}`
      } else {
        if (input.ref !== undefined) throw new Error(`A ${input.kind} is keyed by its identifiers; \`ref\` is for a deal only.`)
        if (input.identifiers.length === 0 || input.identifiers.length > BRAIN_ENSURE_MAX_IDENTIFIERS) throw new Error(`A ${input.kind} needs 1–${BRAIN_ENSURE_MAX_IDENTIFIERS} identifiers.`)
        for (const id of input.identifiers) {
          if (!isBrainIdentifierKind(id.kind)) throw new Error(`An identifier is a domain or an email; not ${JSON.stringify(id.kind)}.`)
          if (BRAIN_IDENTIFIER_ENTITY_KIND[id.kind] !== input.kind) throw new Error(`A ${id.kind} keys the ${BRAIN_IDENTIFIER_ENTITY_KIND[id.kind]} kind, not ${input.kind}.`)
          const value = stored(id.kind, id.value)
          wanted.set(`${id.kind}:${value}`, { kind: id.kind, value })
        }
        const first = [...wanted.values()].sort((a, b) => a.kind.localeCompare(b.kind) || a.value.localeCompare(b.value))[0]!
        canonicalKey = `${first.kind}:${first.value}`
      }
      if (input.kind === 'person')
        for (const id of wanted.values()) {
          const member = options.members?.find((m) => normalizeEmailAddress(m.email) === id.value)
          if (member) memberEntity(member)
        }
      const holders = [...wanted.values()].flatMap((id) => {
        const e = holder(id.kind, id.value)
        return e ? [{ kind: id.kind, value: id.value, entityId: e.id, label: e.label }] : []
      })
      if (new Set(holders.map((h) => h.entityId)).size > 1) throw new BrainEntityConflictError(holders)
      const entity =
        (holders[0] ? entities.get(holders[0].entityId)! : null) ??
        [...entities.values()].find((e) => e.kind === input.kind && e.canonicalKey === canonicalKey) ??
        create({ kind: input.kind, label, memberUserId: null, canonicalKey })
      for (const id of wanted.values()) if (!identifiers.has(`${id.kind}:${id.value}`)) keep(entity.id, id.kind, id.value, `module:${moduleId}`, opts.by)
      return { id: entity.id, kind: input.kind, label: entity.label, memberUserId: entity.memberUserId, identifiers: idsOf(entity.id) }
    },
  }
}

// ── calls on the SDK (appended, coreApi 1.7.0): bell notices (ctx.notifications) ──────────────────
import type { HostNotifications, ModuleNoticeInput } from './notifications'

/**
 * In-memory bell notices (the semantics of $lib/server/notifications/module-notices): one per
 * module, person and key; `notices` lists what was added, `pushed` the inbox keys a live host would
 * have pushed (only newly added ones). Missing key/title or an href that is no app path throws.
 */
export function memoryNotifications(): HostNotifications & {
  notices: Array<{ moduleId: string; personId: string } & ModuleNoticeInput>
  pushed: string[]
} {
  const notices: Array<{ moduleId: string; personId: string } & ModuleNoticeInput> = []
  const pushed: string[] = []
  return {
    notices,
    pushed,
    async notify(moduleId, personId, notice) {
      if (!personId || !notice.key?.trim() || !notice.title?.trim()) throw new Error(`module ${moduleId}: notify needs a person, a key and a title`)
      if (!notice.href.startsWith('/') || notice.href.startsWith('//')) throw new Error(`module ${moduleId}: notify: href must be a path in the app`)
      const key = notice.key.trim()
      if (notices.some((n) => n.moduleId === moduleId && n.personId === personId && n.key === key)) return { added: false }
      notices.push({ moduleId, personId, ...notice, key })
      pushed.push(`module:${moduleId}:${key}`)
      return { added: true }
    },
  }
}

// ── CRM C5 (appended, coreApi 1.10.0): Email's audience in memory (ctx.emailAudience) ──────────────
import type { EmailAudienceContact, EmailAudienceCursor, EmailAudienceList, ModuleEmailAudience } from './email-audience'

/** An ISO time as microseconds since the epoch (Postgres' precision: digits past the millisecond count too). */
function isoMicros(iso: string): number {
  const ms = Date.parse(iso)
  if (Number.isNaN(ms)) throw new TypeError(`memoryEmailAudience: not an ISO 8601 time: ${iso}`)
  const fraction = /\.(\d+)/.exec(iso)?.[1] ?? ''
  const micros = fraction.length > 3 ? Number(fraction.slice(3, 6).padEnd(3, '0')) : 0
  // Exact as a number: microseconds since 1970 stay far below 2^53.
  return ms * 1000 + micros
}

/**
 * Email's audience in memory (the semantics of the core's email/platform/audience-read): `lists()`
 * by name with each list's size, `changedSince` by (updatedAt, id) after the cursor, oldest first,
 * a limit outside 1–500 throws. `put(contact)` adds or changes a contact the way Email would
 * (updatedAt moves to a later time unless given), `remove(id)` deletes one, `addList` adds a list.
 */
export function memoryEmailAudience(seed: { lists?: Array<{ id: string; name: string }>; contacts?: EmailAudienceContact[] } = {}): ModuleEmailAudience & {
  addList(list: { id: string; name: string }): void
  put(contact: Omit<EmailAudienceContact, 'updatedAt'> & { updatedAt?: string }): EmailAudienceContact
  remove(id: string): void
} {
  const lists = new Map<string, { id: string; name: string }>()
  const contacts = new Map<string, EmailAudienceContact>()
  let clock = Date.parse('2026-01-01T00:00:00.000Z')
  for (const l of seed.lists ?? []) lists.set(l.id, { ...l })
  for (const c of seed.contacts ?? []) {
    if (!lists.has(c.listId)) throw new Error(`memoryEmailAudience: contact ${c.id} is on list ${c.listId}, which the seed does not have`)
    contacts.set(c.id, { ...c })
    clock = Math.max(clock, Date.parse(c.updatedAt))
  }
  const order = (a: EmailAudienceContact, b: EmailAudienceContact) => {
    const d = isoMicros(a.updatedAt) - isoMicros(b.updatedAt)
    return d < 0 ? -1 : d > 0 ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  }
  const after = (c: EmailAudienceContact, cursor: EmailAudienceCursor) => order(c, { ...c, updatedAt: cursor.updatedAt, id: cursor.id }) > 0
  return {
    async lists(): Promise<EmailAudienceList[]> {
      return [...lists.values()]
        .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.id < b.id ? -1 : 1))
        .map((l) => ({ id: l.id, name: l.name, contacts: [...contacts.values()].filter((c) => c.listId === l.id).length }))
    },
    async changedSince(listIds, cursor, limit) {
      if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new RangeError(`emailAudience.changedSince: limit must be a whole number from 1 to 500, got ${limit}`)
      const wanted = new Set(listIds)
      return [...contacts.values()]
        .filter((c) => wanted.has(c.listId) && (cursor === null || after(c, cursor)))
        .sort(order)
        .slice(0, limit)
        .map((c) => ({ ...c }))
    },
    addList(list) {
      lists.set(list.id, { ...list })
    },
    put(contact) {
      if (!lists.has(contact.listId)) throw new Error(`memoryEmailAudience: no list ${contact.listId}`)
      // A given time moves the clock too: a later put without one is always after it.
      clock = contact.updatedAt === undefined ? clock + 1 : Math.max(clock, Date.parse(contact.updatedAt))
      const row: EmailAudienceContact = { ...contact, email: contact.email.trim().toLowerCase(), updatedAt: contact.updatedAt ?? new Date(clock).toISOString() }
      contacts.set(row.id, row)
      return { ...row }
    },
    remove(id) {
      contacts.delete(id)
    },
  }
}

// ── support channels (appended, coreApi 1.11.0): AI readiness in memory (ctx.aiReadiness) ─────────
import type { AiSlot, ModuleAiReadiness } from './ai-readiness'

/** AI readiness in memory: every slot resolves unless `broken` names it with the core's sentence; `checked` records each ask. */
export function memoryAiReadiness(broken: Partial<Record<AiSlot, string>> = {}): ModuleAiReadiness & { checked: AiSlot[][] } {
  const checked: AiSlot[][] = []
  return {
    checked,
    async check(slots) {
      checked.push([...slots])
      const problems = slots.flatMap((slot) => (broken[slot] ? [{ slot, message: broken[slot]! }] : []))
      return { ready: problems.length === 0, problems }
    },
  }
}

// ── module i18n on the server (appended, coreApi 1.12.0): a fixed reader language (reader-locale.ts) ─────
import type { Locale } from './i18n'
import { bindReaderLocaleHost } from './reader-locale'

/**
 * Binds the reader-locale host for a spec: every request, tool caller and person reads `locale`
 * unless `people` names theirs (a request's `locals.user.id`, a tool principal's id); agents,
 * co-workers, services and `companyLocale()` read `company` (default: `locale`).
 */
export function bindTestReaderLocale(locale: Locale, o: { people?: Record<string, Locale>; company?: Locale } = {}): void {
  const company = o.company ?? locale
  const person = (id: string | undefined) => (id !== undefined ? o.people?.[id] : undefined) ?? locale
  bindReaderLocaleHost({
    request: async (event) => person((event.locals as { user?: { id?: string } | null } | undefined)?.user?.id ?? undefined),
    principal: async (p) => (p.kind === 'human' ? person(p.id) : company),
    person: async (id) => person(id),
    company: async () => company,
  })
}
