import type { OfficialModuleContext } from './module'
import type { ToolPrincipal } from './tools'

/**
 * The agent runtime for official modules (plan/phase-module-repos.md; co-workers on the SDK). The
 * runtime is core (src/lib/core-modules/orchestrator/, the durable engine, the brain); a module that
 * runs agents in it — the AI co-workers: a co-worker's turn, its rhythms and its event reactions —
 * reaches it only through `agentRuntimeOf(ctx)`. The host injects `ctx.agentRuntime`
 * (src/lib/module-host/official-sdk.ts officialSdkAgentRuntime; the types are checked against the
 * kernel's there). Every call is the core's own code path: nothing here re-implements the runtime.
 */

/** A run's principal, resolved per dispatch (kernel AgentPrincipalContext). */
export type ModuleAgentPrincipalContext = { agentId: string; sessionId: string; requestedBy?: string }

/** What a turn's own prompt is assembled from (kernel AgentTurnContext). */
export type ModuleAgentTurnContext = {
  agentId: string
  sessionId: string
  principal: ToolPrincipal
  input: string
  requestedBy?: string
}

/**
 * An agent that acts as itself (an AI co-worker): its own principal, its own daily cap on the cost
 * ledger, its own prompt per turn. The kernel's AgentConfig as far as a module declares one.
 */
export type ModuleAgentConfig = {
  id: string
  personaName: string
  description: string
  loopEngine: string
  toolScope: { modules: string[] } | 'all'
  /** The registry tools offered directly; every other tool in reach goes through `ee`. */
  directTools: readonly string[]
  memoryScope: 'personal' | 'project' | 'company'
  verificationPolicy: 'none' | 'tests-and-check'
  instructions: (turn: ModuleAgentTurnContext) => string | Promise<string>
  /** A chat model of the vetted pool; absent: the company's chat slot. */
  modelId?: string
  actsAs: {
    kind: 'self'
    principalFor(ctx: ModuleAgentPrincipalContext): ToolPrincipal | Promise<ToolPrincipal>
    dailySpendCapUsd: number
  }
  /** The AI task its model calls count under (the core's AI task catalog). */
  task: 'coworkers.turn'
  enabled: boolean
}

/** Where the runtime (re)loads a module's agents from; loadAgents keeps exactly this set registered. */
export type ModuleAgentSource = { listAgentConfigs(): Promise<ModuleAgentConfig[]> }

export type ModuleAgentDispatchOptions = {
  requestedBy?: string
  loopEngine?: string
  ownerText?: string
  turnId?: string
}

/** The process's agent runtime as a module drives it (kernel AgentRuntime: loadAgents, dispatchAsAgent). */
export type ModuleAgentRuntime = {
  loadAgents(source: ModuleAgentSource): Promise<{ registered: string[]; replaced: string[]; unregistered: string[] }>
  /** Runs one turn as the agent itself; resolves with its reply text. No stream sinks: a module's turn posts its own reply. */
  dispatchAsAgent(agentId: string, sessionId: string, input: string, sinks: undefined, options: ModuleAgentDispatchOptions): Promise<string>
}

/** Where the company's model calls go right now (the core's slot source). */
export type ModuleAiSource = 'eigeninference' | 'byok'

export type ModuleAgentRuntimeService = {
  /** The runtime, once boot has composed it (may be after the module's start(): waits for it). */
  runtime(): Promise<ModuleAgentRuntime>
  /** Resolves once every official module is loaded (other modules' ports exist from then on). */
  modulesReady(): Promise<void>
  /** Runs `stop` on the process's shutdown signal; returns the undo for the module's stop(). */
  onShutdown(label: string, stop: () => void): () => void
  /** The company's AI source (eigenInference or its own keys). */
  aiSource(): Promise<ModuleAiSource>
  /** Runs `fn` inside a cost trace: every model call in it is logged under `groupId`. */
  inTrace<T>(groupId: string, fn: () => Promise<T>): Promise<T>
  /** What one traced run cost an agent (the cost log's rows of `groupId` for `agentUserId`, read in its own session), in USD. */
  traceCostUsd(agentUserId: string, groupId: string): Promise<string>
  /** USD the cost ledger shows for `userId` since UTC midnight. */
  spentUsdToday(userId: string): Promise<number>
  /** null when `userId` may still make a model call today, else the daily-cap refusal's sentence. */
  memberCapRefusal(userId: string): Promise<string | null>
  /** Runs `fn` in `userId`'s own database session (row-level security as them; a model call is billed to them). */
  asUser<T>(userId: string, fn: () => Promise<T>): Promise<T>
  // ── co-workers step 2 (see the block at the end of this file) ──
  /** A co-worker's `user` row, its profile and the org chart (core tables), each write in one transaction. */
  identity: CoworkerIdentityStore
  /** Profile pictures: the blob store and the core's checks of an uploaded one. */
  avatars: CoworkerAvatars
  /** The vetted model pool's chat slot (which models a co-worker may run on). */
  models: CoworkerModels
  /** How a model failure reads to a person (the core's gateway sentences). */
  modelFailures: CoworkerModelFailures
  /** Memory's assigned tasks as a co-worker works on them. */
  tasks: CoworkerTasks
  /** The company as a co-worker's prompt states it (read in the co-worker's own database session). */
  companyContext(coworkerId: string): Promise<CoworkerCompanyContext>
  /** A person's stored member role (null: not a member). */
  memberRole(userId: string): Promise<'owner' | 'admin' | 'member' | null>
  /** Weekly schedules (fixed weekdays at a wall time in a zone): the reminders' rules, which rhythms share. */
  schedules: CoworkerWeeklySchedules
}

/** What the host adds to a module's context for this service. */
export type WithAgentRuntime = { agentRuntime: ModuleAgentRuntimeService }

/** The agent runtime service of this module's context; throws when the host injected none. */
export function agentRuntimeOf(ctx: OfficialModuleContext): ModuleAgentRuntimeService {
  const service = (ctx as OfficialModuleContext & Partial<WithAgentRuntime>).agentRuntime
  if (!service) throw new Error(`module ${ctx.moduleId}: its context has no agent runtime (the core's module host injects ctx.agentRuntime)`)
  return service
}

// ── co-workers on the SDK, step 2 (appended): identity, avatars, models, tasks, company context ──────
//
// coworker_profile, org_position and org_position_report stay core (plan/progress.md, co-workers
// step 1): a co-worker is a principal (a `user` row plus its profile) and the org chart seats people
// too. The module reaches them only through `agentRuntimeOf(ctx).identity`, the core's own store
// (src/lib/server/coworkers/identity-store.ts) on the auth pool: every write is one transaction that
// first locks org_position, exactly as before the move. The host checks these types against the
// core's in src/lib/module-host/official-sdk.ts.

/** An active member as the org chart reads it: a production person or a co-worker not removed. */
export type CoworkerIdentityMember = {
  id: string
  name: string
  email: string
  role: 'owner' | 'admin' | 'member'
  kind: 'human' | 'coworker'
  createdAt: Date
  image?: string | null
  avatarSha256?: string | null
}

/** One seat in the org chart (people and co-workers); reportsToUserIds in order, the first mirrored in reportsToUserId. */
export type CoworkerOrgPosition = {
  userId: string
  title: string | null
  reportsToUserId: string | null
  reportsToUserIds: string[]
  accountabilities: string[]
  updatedAt: Date
  updatedBy: string
}

/** A co-worker's role card and runtime settings (coworker_profile). */
export type CoworkerProfileRecord = {
  userId: string
  slug: string
  lens: string
  modelId: string
  enabled: boolean
  dailyCapUsd: number
  templateId: string | null
  createdBy: string
  createdAt: Date
  updatedAt: Date
  removedAt: Date | null
  removedBy: string | null
}

export type NewCoworkerIdentity = {
  user: { id: string; name: string; email: string; image: string | null; avatarSha256: string | null; createdAt: Date }
  profile: CoworkerProfileRecord
  position: CoworkerOrgPosition
}

export type CoworkerIdentityPatch = {
  name?: string
  avatar?: { image: string | null; avatarSha256: string | null }
  profile?: Partial<Pick<CoworkerProfileRecord, 'lens' | 'modelId' | 'dailyCapUsd' | 'enabled'>> & { updatedAt: Date }
  position?: CoworkerOrgPosition
}

export type CoworkerIdentityStore = {
  /** Active members: production people and co-workers that are not removed. */
  listMembers(): Promise<CoworkerIdentityMember[]>
  listPositions(): Promise<CoworkerOrgPosition[]>
  /** Every co-worker profile, removed ones included. */
  listProfiles(): Promise<CoworkerProfileRecord[]>
  /** The user row behind a co-worker, removed ones included (name, email, avatar). */
  coworkerUser(userId: string): Promise<{ id: string; name: string; email: string; image?: string | null; avatarSha256?: string | null } | null>
  slugTaken(slug: string): Promise<boolean>
  /** User row (kind coworker, role member, no account) + profile + org position, together. */
  insertCoworker(input: NewCoworkerIdentity): Promise<void>
  updateCoworker(userId: string, patch: CoworkerIdentityPatch): Promise<void>
  upsertPosition(row: CoworkerOrgPosition): Promise<void>
  /** Marks the co-worker removed (and off) and moves its direct reports to `reparentTo`. */
  markRemoved(userId: string, at: Date, by: string, reparentTo: string[]): Promise<void>
  /** Runs `fn` as one transaction over a store that sees the org chart serialized against every other org write. */
  transaction<T>(fn: (store: CoworkerIdentityStore) => Promise<T>): Promise<T>
}

/** Where a staged picture is put (the avatar blob store, or a spec's double). */
export type CoworkerAvatarStage = { put(bytes: Uint8Array): Promise<{ sha256: string }> }
export type CoworkerStagedAvatar = { ok: true; sha256: string } | { ok: false; status: 400 | 413 | 415; error: string }

export type CoworkerAvatars = {
  /** Whether the blob store holds this picture. */
  exists(sha256: string): Promise<boolean>
  /** The avatar blob store. */
  store(): Promise<CoworkerAvatarStage>
  /** Checks an uploaded picture (square WebP, 64–512 px, at most 256 KB) and puts it in `store`. */
  stage(bytes: Uint8Array, contentType: string | null, store: CoworkerAvatarStage): Promise<CoworkerStagedAvatar>
}

export type CoworkerModels = {
  /** The pool's chat models (id, note, recommended). */
  chatModels(): Array<{ id: string; note: string; recommended: boolean }>
  /** Null when `model` is a chat model of the pool, else the pool's refusal sentence (which models it holds). */
  notInChatPool(model: string): string | null
  /** The pool's recommended chat model on `provider`. */
  recommendedChat(provider: 'openrouter' | 'opper'): string
}

export type CoworkerModelFailures = {
  /** A model failure's text as a person reads it: on eigenInference no pool provider or model is named. */
  facing(message: string, eigenInference: boolean): string
  /** The sentence for an empty model reply found in `err`'s causes, or null when it is not one. */
  emptyReply(err: unknown): string | null
  /** The sentence for a reply with no text at all. */
  noText(): string
}

/** An assigned task as the co-worker it is given to reads it (Memory's AssignedTaskView). */
export type CoworkerAssignedTask = {
  id: string
  title: string
  context: string
  dueOn: string | null
  status: 'open' | 'done'
  createdVia: 'person' | 'assistant'
  createdAt: string
  completedAt: string | null
  assigner: { id: string; name: string }
  assignee: { id: string; name: string }
  project: { id: string; label: string } | null
  role: string
  update: { kind: string; at: string } | null
  comments: Array<{ id: string; author: { id: string; name: string }; body: string; at: string }>
}

export type CoworkerTasks = {
  /** The task as `coworkerId` reads it; null when it is gone or not theirs. */
  read(coworkerId: string, taskId: string): Promise<CoworkerAssignedTask | null>
  /** The tasks service's own 'forbidden' refusal (Memory reads it as its tool error), to throw. */
  forbidden(message: string): Error
  /** Runs `fn` outside any request's database scope (a run outlives the request that started it). */
  outsideRequest<T>(fn: () => T): T
}

/** What a co-worker's prompt says about the company: absent answers stay null, nothing is made up. */
export type CoworkerCompanyContext = { name: string | null; profile: string | null; brandVoice: string | null }

/** RFC 5545 weekday codes, Monday first (the reminders' WEEKDAYS). */
export type CoworkerWeekday = 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU'

/** Fixed weekdays at one wall time (HH:MM, 24 h) in an IANA zone. */
export type CoworkerWeeklySchedule = { weekdays: CoworkerWeekday[]; time: string; timeZone: string }

export type CoworkerWeeklySchedules = {
  /** The schedule normalized (weekdays sorted Monday first, deduplicated), or the reminders' sentence naming what is wrong. */
  validate(s: { weekdays: readonly string[]; time: string; timeZone: string }): { ok: true; schedule: CoworkerWeeklySchedule } | { ok: false; error: string }
  /** The first slot strictly after `after`. */
  next(s: CoworkerWeeklySchedule, after: Date): Date
  /** The slots after `handledThrough` up to `now`: the oldest, the latest and how many; null when none. */
  due(s: CoworkerWeeklySchedule, handledThrough: Date, now: Date): { oldest: Date; latest: Date; count: number } | null
}
