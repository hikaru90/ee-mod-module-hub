import type { OfficialModuleContext } from './module'

/**
 * Audit events of an official module (plan/phase-module-repos.md, "events"): like `ctx.events.emit`,
 * plus the principal who caused the event (a person's id, or an agent's principal id), so the
 * activity trail names who did it. The host stamps the source (`urn:eigenenterprise:module:<id>`),
 * the id and the time; the type must be in the core event catalog under this module, else the emit
 * throws. The core's module host injects the service as `ctx.audit`; `auditOf(ctx)` binds it to the
 * module's own id and fails loud where no host injected one.
 */
export type AuditEvent = { type: string; principalId: string; payload: Record<string, unknown> | null }

/** The host's service: the module's id is the source. */
export type ModuleAuditService = { emit(moduleId: string, event: AuditEvent): Promise<void> }

/** What the host adds to a module's context for this service. */
export type WithAudit = { audit: ModuleAuditService }

/** What a module calls: its own events, with their principal. */
export type ModuleAudit = { emit(event: AuditEvent): Promise<void> }

/** The audit events of this module's context; throws when the host injected none. */
export function auditOf(ctx: OfficialModuleContext): ModuleAudit {
  const audit = (ctx as OfficialModuleContext & Partial<WithAudit>).audit
  if (!audit) throw new Error(`module ${ctx.moduleId}: its context has no audit service (the core's module host injects ctx.audit)`)
  return { emit: (event) => audit.emit(ctx.moduleId, event) }
}

// ── appended (website on the SDK): reading the tool audit trail ─────────────────────────────────

/** One kernel event as stored (the core's KernelEvent). */
export type AuditTrailEvent = { id: string; ts: string; type: string; principalId?: string; source?: string; payload: unknown }

export type ModuleAuditTrail = {
  /** The newest `tool.executed` audit rows of the company, newest first, at most `limit`. */
  toolEvents(limit: number): Promise<AuditTrailEvent[]>
}

export type WithAuditTrail = { auditTrail: ModuleAuditTrail }

/** The audit-trail read of this module's context; throws when the host injected none. */
export function auditTrailOf(ctx: OfficialModuleContext): ModuleAuditTrail {
  const trail = (ctx as OfficialModuleContext & Partial<WithAuditTrail>).auditTrail
  if (!trail) throw new Error(`module ${ctx.moduleId}: its context has no audit trail (the core's module host injects ctx.auditTrail)`)
  return trail
}
