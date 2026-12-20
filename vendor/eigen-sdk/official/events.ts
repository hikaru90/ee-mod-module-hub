/**
 * Events of an official module (plan/phase-module-repos.md, "events"). The host stamps the source
 * (`urn:eigenenterprise:module:<id>`), the id and the time; the type must be in the core event
 * catalog (src/lib/kernel/event-catalog.ts) under this module, else the emit throws.
 */
export type ModuleEvents = {
  emit(type: string, payload: Record<string, unknown> | null): Promise<void>
}

// ── appended (CRM groundwork, plan/phase-crm.md C0): subscriptions ───────────────────────────────

/**
 * One kernel event as an official module's subscription receives it (`events` of its definition,
 * module.ts): the module runtime's DeliveredEvent (contracts/sdk/module-runtime.ts), with the
 * actor and the source always present. Delivery is at-least-once: a handler is idempotent on `id`.
 */
export type ModuleDeliveredEvent = {
  id: string
  /** When it happened (ISO 8601). */
  ts: string
  /** A type of the kernel event catalog (src/lib/kernel/event-catalog.ts + the published shell events). */
  type: string
  /** Who caused it (a person's id, an agent's principal id); null for an event no principal caused. */
  principalId: string | null
  /** Who emitted it (`urn:eigenenterprise:module:<id>` for a module); null for a kernel event without one. */
  source: string | null
  payload: unknown
}

/**
 * The principal an official module's event handlers act as (the `call` a handler is given): the
 * module itself, a service principal `service:<module id>` with the service role, as the core's
 * own background services act (service:email, service:security).
 */
export function moduleServicePrincipal(moduleId: string): { id: string; kind: 'service'; roles: string[] } {
  if (typeof moduleId !== 'string' || moduleId.trim() === '') throw new Error('moduleServicePrincipal: no module id')
  return { id: `service:${moduleId}`, kind: 'service', roles: ['agent'] }
}
