import type { ToolPrincipal } from './tools'

/**
 * Who a tool call is, as an official module asks it (plan/phase-module-repos.md, "auth/principals").
 * The core's own rule (src/lib/kernel/principals.ts `actsAsMember`); src/lib/module-host/official-sdk.ts
 * proves at compile time that both take the same principal.
 *
 * Imports only SDK types: vendorable as is.
 */

/**
 * The call acts as a company member: a person (themselves, or the company brain acting as them —
 * the principal IS the person) or an AI co-worker on its own seat. An `agent` or `service` principal
 * is not a member; a module decides for itself what such a caller may do.
 */
export function actsAsMember(principal: Pick<ToolPrincipal, 'kind'>): boolean {
  return principal.kind === 'human' || principal.kind === 'coworker'
}

// ── co-workers on the SDK (appended) ─────────────────────────────────────────────────────────
import { toolError } from './tools'

export type CoworkerPrincipal = { id: string; kind: 'coworker'; roles: string[]; agentId: string }

/**
 * The principal an AI co-worker's own calls run as: its user id, the member role, the agent it
 * runs as (the kernel's `coworkerPrincipal`; official-sdk.ts proves both answer the same shape).
 */
export function coworkerPrincipal(userId: string, agentId: string): CoworkerPrincipal {
  if (typeof userId !== 'string' || userId.trim() === '') throw toolError('invalid_principal', "a co-worker principal names the co-worker's user id")
  if (typeof agentId !== 'string' || agentId.trim() === '') throw toolError('invalid_principal', 'a co-worker principal names the agent it runs as')
  return { id: userId, kind: 'coworker', roles: ['member'], agentId }
}

/**
 * Appended (brand on the SDK): the call is a person's own click — a human principal, not the company
 * brain acting for them nor a module (the core's `isDirectHuman`; official-sdk.ts proves they agree).
 */
export function isDirectHuman(principal: Pick<ToolPrincipal, 'kind' | 'via'>): boolean {
  return principal.kind === 'human' && principal.via === undefined
}

/** `kind:id`, plus `via brain:<agent>` / `via module:<id>` when something carried the call (the kernel's principalRef). */
export function principalRef(principal: ToolPrincipal): string {
  const own = `${principal.kind}:${principal.id}`
  if (principal.via === 'module' && principal.moduleId) return `${own} via module:${principal.moduleId}`
  return principal.via === 'brain' ? `${own} via brain:${principal.agentId}` : own
}

// ── appended (website on the SDK): who a call is in the audit's words ──────────────────────────

/**
 * The company brain carried the call for its person (`via: 'brain'`; provenance, never a permission).
 * A type guard since messages on the SDK: after it the agent id is known.
 */
export function isViaBrain<P extends Pick<ToolPrincipal, 'via' | 'agentId'>>(principal: P): principal is P & { via: 'brain'; agentId: string } {
  return principal.via === 'brain'
}
