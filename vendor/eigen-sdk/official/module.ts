import type { ModuleData } from './data'
import type { ModuleDeliveredEvent, ModuleEvents } from './events'
import type { PublicSurface } from './public'
import type { ModuleLifecycle } from './lifecycle'
import type { ModuleLlm } from './llm'
import type { ModuleMember, ModulePeople } from './people'
import type { PortAccess } from './ports'
import type { ModulePush } from './push'
import type { ToolDescriptor, ToolPrincipal } from './tools'

/**
 * An official (in-process) module as the SDK sees it (plan/phase-module-repos.md R1, R3): its
 * manifest, its definition (`tools`, `ports`, `start`, `stop`) and the context every hook receives.
 * The core's module host builds the context per module (src/lib/module-host/official-sdk.ts) and
 * injects the implementations; a module's own tests build one with the SDK test kernel.
 */

/** The module's manifest (the kernel's ModuleManifest, as far as an official module declares it). */
export type OfficialModuleManifest = {
  id: string
  name: string
  version: string
  description: string
  /** Every tool name it provides (tools(ctx) must return them all). */
  tools: string[]
  /** Other modules it needs switched on. */
  requires?: string[]
  /** A system module: switched on once when first installed. */
  system?: boolean
  /** Who may call the module's tools by default; the core's ModuleManifest requires it. */
  permissions: { roles: string[]; background?: boolean }
}

/** A registry call as a person, from a module (provenance via: 'module'). */
export type RegistryCall = { principal: ToolPrincipal; requestId: string }

export type OfficialModuleContext = {
  /** This module's kernel id. */
  moduleId: string
  /** Runs any registry tool as the given principal (permission and RLS as for that principal). */
  registry: { execute(tool: string, input: unknown, call: RegistryCall): Promise<unknown> }
  /** Whether a module (this one or another) is switched on. */
  activations: { get(moduleId: string): Promise<boolean> }
  ports: PortAccess
  events: ModuleEvents
  data: ModuleData
  people: ModulePeople
  llm: ModuleLlm
  push: ModulePush
}

export type OfficialModuleDefinition<Ctx extends OfficialModuleContext = OfficialModuleContext> = {
  manifest: OfficialModuleManifest
  tools: (ctx: Ctx) => ToolDescriptor[] | Promise<ToolDescriptor[]>
  /** Every port named in release.json `ports`, by name. */
  ports?: (ctx: Ctx) => Record<string, unknown> | Promise<Record<string, unknown>>
  /** coreApi 1.1 (public.ts): the public visitor surface under `/pub/<id>`; module.json declares `public`. */
  publicSurface?: (ctx: Ctx) => PublicSurface | Promise<PublicSurface>
  /** Background work (a tick) — never at import time. */
  start?: (ctx: Ctx) => void | Promise<void>
  stop?: () => void | Promise<void>
  /** Member lifecycle hooks (lifecycle.ts): `memberRemoved` deletes the member's rows in the module's own schema. */
  lifecycle?: ModuleLifecycle<Ctx>
  /**
   * Appended (CRM groundwork): its event subscriptions, by kernel event type (`contacts.created`).
   * Each type must be in the kernel event catalog, else the module is not loaded. See ModuleEventHandler.
   */
  events?: Record<string, ModuleEventHandler<Ctx>>
}

/**
 * Appended (CRM groundwork, plan/phase-crm.md C0): what an official module's subscription runs for
 * each event of its type, as the module runtime's `events` (contracts/sdk/module-runtime.ts).
 *
 * - Delivery is at-least-once, in (time, id) order across all of the module's subscriptions, only
 *   while the module is switched on; switched off, events wait and are delivered once it is on again.
 *   Events from before the module first subscribed are never delivered.
 * - Throwing (or taking longer than 30 s) fails the delivery: the same event comes again after 1 s,
 *   2 s, 4 s … (at most 10 min apart), the module's later events wait behind it, and after 24 h of
 *   failing it is dropped and counted. Every failure is logged and shown by kernel.module_subscriptions.
 * - `call` is the module's own principal (moduleServicePrincipal): `ctx.registry.execute(tool, input, call)`.
 */
export type ModuleEventHandler<Ctx extends OfficialModuleContext = OfficialModuleContext> = (
  event: ModuleDeliveredEvent,
  ctx: Ctx,
  call: RegistryCall,
) => void | Promise<void>

/** The module's default export. Identity at runtime; it checks the definition against the SDK and keeps its own types. */
export function defineOfficialModule<D extends OfficialModuleDefinition>(definition: D): D {
  return definition
}

export type { ModuleMember }

/**
 * Appended (wave 3b): manifest fields beyond OfficialModuleManifest that official modules declare
 * (the kernel's ModuleManifest has them; official-sdk.ts proves the full manifest still fits).
 */
export type OfficialModuleManifestFull = OfficialModuleManifest & {
  /** Tool namespaces besides the id (a namespace has no hyphen: `search_console` for `search-console`). */
  toolNamespaces?: string[]
  /** No sidebar entry, no Plugins card, no page: a visitor never sees it. */
  internal?: boolean
  /** Tools that wait on the company's approval mode. */
  approvalGated?: string[]
  /** Appended (website on the SDK): the source kinds it reports to the company brain (brain.ts; messages reports its kinds here too). */
  brain?: { kinds: string[] }
}
