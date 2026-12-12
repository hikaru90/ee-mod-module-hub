import type { OfficialModuleContext } from './module'

/**
 * The core's per-person job queue as an official module uses it (plan/phase-module-releases.md §10
 * step 5; calendar on the SDK): the module queues a job for a person and provides the handler that
 * runs it, from `start()` (the undo goes in `stop()`). Only the job types the core lists for the
 * module (src/lib/module-host/official-sdk.ts MODULE_JOB_TYPES) — a module never queues or handles
 * another's. A job whose module is not loaded fails loud and is retried by the queue, like any job.
 * Ticks (no person, every minute) are `hubServices(ctx).background.provideTick` (hub.ts).
 */

/** A queued job as its handler gets it: its type, payload and the person it was queued for. */
export type ModuleJob = {
  jobType: string
  payload: Record<string, unknown>
  /** The queue row's person (a per-person job such as Calendar's mail reading needs it). */
  userId?: string
}

export type ModuleJobInput = {
  userId: string
  jobType: string
  runAfter: Date
  /** A job with the same person and key already queued is not queued again. */
  dedupeKey?: string | null
  payload?: Record<string, unknown>
  /** How often the queue tries before it gives up (drive step 2: Drive's Memory re-index tries 5 times); else the queue's default. */
  maxAttempts?: number
}

export type ModuleJobs = {
  /** Queues a job of this module for a person. */
  enqueue(job: ModuleJobInput): Promise<{ enqueued: true; jobId: string } | { enqueued: false; reason: 'duplicate' }>
  /** Provides the handler of one of this module's job types; returns the undo for `stop()`. */
  provideHandler(jobType: string, handler: (job: ModuleJob) => Promise<void>): () => void
}

/** What the host gives (the module id is bound by jobsOf). */
export type HostJobs = {
  enqueue(moduleId: string, job: ModuleJobInput): ReturnType<ModuleJobs['enqueue']>
  provideHandler(moduleId: string, jobType: string, handler: (job: ModuleJob) => Promise<void>): () => void
}

/** What the host adds to a module's context for this service. */
export type WithJobs = { jobs: HostJobs }

/** The job service of this module's context; throws when the host injected none. */
export function jobsOf(ctx: OfficialModuleContext): ModuleJobs {
  const jobs = (ctx as OfficialModuleContext & Partial<WithJobs>).jobs
  if (!jobs) throw new Error(`module ${ctx.moduleId}: its context has no jobs service (the core's module host injects ctx.jobs)`)
  return {
    enqueue: (job) => jobs.enqueue(ctx.moduleId, job),
    provideHandler: (jobType, handler) => jobs.provideHandler(ctx.moduleId, jobType, handler),
  }
}
