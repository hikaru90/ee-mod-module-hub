import type { ModuleData } from './data'
import type { ModuleEvents } from './events'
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
  /** Background work (a tick) — never at import time. */
  start?: (ctx: Ctx) => void | Promise<void>
  stop?: () => void | Promise<void>
  /** Member lifecycle hooks (lifecycle.ts): `memberRemoved` deletes the member's rows in the module's own schema. */
  lifecycle?: ModuleLifecycle<Ctx>
}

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
