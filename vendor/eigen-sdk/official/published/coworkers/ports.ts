// Published by the AI co-workers module (plan/phase-module-repos.md R5): the co-worker shapes and the
// types of the ports it gives (the core's org pages, the dashboard, Memory, Messages read them).
// Imports nothing; the SDK carries a byte copy in contracts/sdk/official/published/coworkers/
// (published.spec). The core's $lib/ports/coworkers re-exports this set (one source).
//
// The ports (each looked up at call time; `port_unavailable` while Co-workers is not loaded):
// - `coworkers.directory`: a co-worker's role card (Memory's writer check).
// - `coworkers.tasks`: a task given to a co-worker queues its turn; the delegation chain it carries.
// - `coworkers.presence`: the co-workers' presence in Messages, from facts and Messages' typing board.
// - `coworkers.notices`: "Needs you" rows for a person (the dashboard and the bell).

/** The port name: what Messages shows for each co-worker. */
export const COWORKERS_PRESENCE_PORT = 'coworkers.presence'

/** A co-worker's status in Messages. */
export type CoworkerPresenceStatus = 'available' | 'busy' | 'capped' | 'paused'

/** What triggers a co-worker turn (coworker_run.trigger_kind). */
export const COWORKER_TRIGGER_KINDS = ['mention', 'dm', 'assignment', 'rhythm', 'event'] as const
export type CoworkerTriggerKind = (typeof COWORKER_TRIGGER_KINDS)[number]
export const COWORKER_RUN_STATUSES = ['queued', 'running', 'done', 'failed', 'stopped'] as const
export type CoworkerRunStatus = (typeof COWORKER_RUN_STATUSES)[number]
/**
 * Why a turn did not answer (migration 0172; not_member and task_unavailable 0173); null for a turn that answered.
 * not_member: a rhythm's conversation no longer has the co-worker in it. task_unavailable: the task is done or gone.
 */
export const COWORKER_STOP_REASONS = [
  'thread_budget',
  'daily_cap',
  'model_error',
  'post_error',
  'turn_error',
  'interrupted',
  'unavailable',
  'not_member',
  'task_unavailable',
] as const
export type CoworkerStopReason = (typeof COWORKER_STOP_REASONS)[number]

/** The closed set of event kinds a co-worker can be switched on for. */
export const COWORKER_EVENT_KINDS = ['channel_message'] as const
export type CoworkerEventKind = (typeof COWORKER_EVENT_KINDS)[number]

/**
 * What became of one event for one co-worker it could be for (one row per co-worker and event).
 * `skipped_rate_limit` is historical: rows from before 0177, when a co-worker had an hourly
 * decision limit; it is no longer produced.
 */
export const COWORKER_EVENT_OUTCOMES = ['claimed', 'observed', 'queued', 'skipped_rate_limit', 'skipped_daily_cap', 'skipped_author_cap', 'failed'] as const
export type CoworkerEventOutcome = (typeof COWORKER_EVENT_OUTCOMES)[number]

/** What became of routing one event (one row per event: the one Jev call for every co-worker it could be for). */
export const COWORKER_EVENT_ROUTE_OUTCOMES = ['claimed', 'decided', 'skipped_author_cap', 'skipped_daily_cap', 'failed'] as const
export type CoworkerEventRouteOutcome = (typeof COWORKER_EVENT_ROUTE_OUTCOMES)[number]

/** A member's role (the core's MemberRole). */
export type CoworkerMemberRole = 'owner' | 'admin' | 'member'
/** A user row's kind (the core's UserKind). */
export type CoworkerUserKind = 'human' | 'coworker'

export type AccountableHuman = {
  id: string
  name: string
  /** chain = the nearest person up the reports-to chain; owner = nobody human above, so the owner. */
  reason: 'chain' | 'owner'
}

export type CoworkerView = {
  id: string
  name: string
  email: string
  slug: string
  image: string | null
  title: string | null
  accountabilities: string[]
  lens: string
  /**
   * Its stored chat model pick (deprecated in the contract: show {@link modelLabel}). It runs on
   * the company's own key only; on eigenInference the pool's chat pick runs instead.
   */
  modelId: string
  /**
   * What its model shows as (wish 60bd7be2): "eigenInference" on eigenInference, where no model
   * is named to anyone; the model id on the company's own key.
   */
  modelLabel: string
  enabled: boolean
  dailyCapUsd: number
  templateId: string | null
  reportsToUserId: string | null
  reportsToUserIds: string[]
  /** Null only for a removed co-worker (it is out of the chart). */
  accountableHuman: AccountableHuman | null
  accountableHumans: AccountableHuman[]
  agentId: string
  createdBy: string
  createdAt: string
  updatedAt: string
  removedAt: string | null
}

export type OrgChartEntry = {
  id: string
  name: string
  image: string | null
  kind: CoworkerUserKind
  role: CoworkerMemberRole
  title: string | null
  accountabilities: string[]
  reportsToUserId: string | null
  reportsToUserIds: string[]
  /** Co-workers only: the person they answer to (nearest human up the chain, else the owner). */
  accountableHuman: AccountableHuman | null
  /** Co-workers only: all nearest humans across reporting branches, else [owner]. */
  accountableHumans: AccountableHuman[]
  /** Co-workers only: whether it currently works. */
  enabled: boolean | null
}

export type EventSubscriptionsView = {
  userId: string
  /** Every kind of the closed set, on or off. */
  kinds: { kind: CoworkerEventKind; on: boolean }[]
  /** What became of the events it heard, by outcome: in the last hour and the last 24 hours. */
  lastHour: Record<CoworkerEventOutcome, number>
  lastDay: Record<CoworkerEventOutcome, number>
}

export type CoworkerRunEntry = {
  id: string
  triggerKind: CoworkerTriggerKind
  status: CoworkerRunStatus
  stopReason: CoworkerStopReason | null
  costUsd: number
  requestedByUserId: string | null
  conversationId: string | null
  threadRootId: string | null
  triggerMessageId: string | null
  /** The thread in Messages (`/messages?c=…&t=…`); null when hidden or not in a conversation. */
  threadUrl: string | null
  /** The assigned task an assignment run worked on; null when hidden or not a task. */
  taskId: string | null
  /** The task in Memory › Tasks; null when hidden or not a task. */
  taskUrl: string | null
  /** The rhythm a rhythm run is a slot of. */
  rhythmId: string | null
  /** The run happened in a conversation, or on a task, this reader may not see. */
  hidden: boolean
  triggeredAt: string
  startedAt: string | null
  endedAt: string | null
  error: string | null
}

export type CoworkerNotice = {
  run: CoworkerRunEntry
  coworker: { id: string; name: string }
  /** When the notice was made (the run's end). */
  at: string
  /** Where to look: the post or the task when the reader may see it, else the co-worker's profile (its run log). */
  href: string
}

/** A task given to a co-worker, or a person's comment on it (Memory's assigned tasks). */
export type CoworkerTaskEvent =
  | { kind: 'assigned'; taskId: string; coworkerId: string; byUserId: string; at: Date; delegationChain: string[] }
  | { kind: 'commented'; taskId: string; coworkerId: string; byUserId: string; commentId: string; at: Date }

/** `coworkers.directory`. */
export type CoworkersDirectoryPort = {
  /** A co-worker's role card (removed ones included); rejects (not_found) for anyone else. */
  get(userId: string): Promise<CoworkerView>
}

/** `coworkers.tasks`: Memory's assigned tasks hand a co-worker its work through it. */
export type CoworkersTasksPort = {
  /** Queues (and starts in this process) the co-worker's turn on a task given to it, or commented on. */
  work(e: CoworkerTaskEvent): Promise<void>
  /** The delegation chain a task for a co-worker carries; refuses a hand-off past the limit or in a loop. */
  delegation(assigner: { id: string; kind: 'human' | 'coworker' }, assigneeId: string): Promise<string[]>
}

/** Messages' typing board, as far as co-workers read it (a co-worker writing is busy). */
export type PresenceBoard = {
  /** Whether this writer is writing anywhere right now. */
  busy(userId: string): boolean
  subscribe(fn: (f: { conversationId: string; typists: Array<{ userId: string; threadRootId: string | null }> }) => void): () => void
}

/** `coworkers.presence`: what Messages shows for each co-worker. */
export type CoworkersPresencePort = {
  /** Each co-worker's status by user id (absent: removed). */
  statuses(board: PresenceBoard): Promise<Map<string, CoworkerPresenceStatus>>
  /** Called when a status may have changed; returns the unsubscribe. */
  subscribe(board: PresenceBoard, onChange: () => void): () => void
}

/** `coworkers.notices`. */
export type CoworkersNoticesPort = {
  /** The person's open "Needs you" notices of finished or stopped co-worker runs. */
  needsYou(userId: string): Promise<CoworkerNotice[]>
}
