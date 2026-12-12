import type { OfficialModuleContext } from './module'

/**
 * Where a person lives, as the core's day-based features read it (plan/phase-module-repos.md,
 * "auth/principals"): their own time zone (Settings → Notifications), else the company's anchor zone
 * — the zone Memory's agenda and "today" use, so a module's "today" is the same day as the core's.
 * Unlike `ctx.people.timeZone` (null when the person set none), this always answers a zone. The core's
 * module host injects it as `ctx.time`; `timeOf(ctx)` reads it and fails loud where no host injected one.
 */
export type ModuleTime = {
  /** The person's IANA time zone, else the company's anchor zone. */
  zoneOf(personId: string): Promise<string>
}

/** What the host adds to a module's context for this service. */
export type WithTime = { time: ModuleTime }

/** The time service of this module's context; throws when the host injected none. */
export function timeOf(ctx: OfficialModuleContext): ModuleTime {
  const time = (ctx as OfficialModuleContext & Partial<WithTime>).time
  if (!time) throw new Error(`module ${ctx.moduleId}: its context has no time service (the core's module host injects ctx.time)`)
  return time
}
