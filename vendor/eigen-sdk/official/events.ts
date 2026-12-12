/**
 * Events of an official module (plan/phase-module-repos.md, "events"). The host stamps the source
 * (`urn:eigenenterprise:module:<id>`), the id and the time; the type must be in the core event
 * catalog (src/lib/kernel/event-catalog.ts) under this module, else the emit throws.
 */
export type ModuleEvents = {
  emit(type: string, payload: Record<string, unknown> | null): Promise<void>
}
