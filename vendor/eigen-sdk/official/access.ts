import type { OfficialModuleContext } from './module'

/**
 * The access contract for official modules (plan/phase-workspace.md §2, the core's
 * $lib/server/access): one model for "who may see/change this", used by Drive (folders, files) and
 * Messages (channels). The rules (owner/admin override, strongest grant, folder chains,
 * participant-only DM folders, audit) stay the core's; a module asks through `accessOf(ctx)` (the
 * host injects `ctx.access`; fails loud without one). A module's specs use `memoryAccess()` from
 * test-kernel: an in-memory double of the same calls (never the rules for production).
 */

export type AccessResourceType = 'channel' | 'folder' | 'file'
export type AccessLevel = 'view' | 'edit' | 'manage'
export type AccessSubject = { kind: 'user'; userId: string } | { kind: 'group'; groupId: string } | { kind: 'company' }
export type AccessGrant = { resourceType: AccessResourceType; resourceId: string; subject: AccessSubject; level: AccessLevel }
export type AccessGrantInput = { subject: AccessSubject; level: AccessLevel }
/** Folder ids that contain a folder/file, nearest parent first (Drive resolves the chain). */
export type AccessResourceChain = { ancestors?: readonly string[] }

export type AccessErrorCode = 'forbidden' | 'invalid_grant' | 'unknown_resource_type' | 'invalid_chain'

/** Whether a resource of this type with this id exists (registered by the owning module). */
export type AccessResourceResolver = (resourceId: string) => Promise<boolean>
/** Which of these ids exist, in one read. */
export type AccessResourceBatchResolver = (resourceIds: readonly string[]) => Promise<Set<string>>

export type ModuleAccess = {
  /** Owner/admin manage (except participant-only folders); otherwise the strongest grant. Fails closed. */
  canAccess(userId: string, resourceType: AccessResourceType, resourceId: string, level: AccessLevel, chain?: AccessResourceChain): Promise<boolean>
  /** The ids among these (flat resources) on which the user holds `level`. */
  canAccessMany(userId: string, resourceType: AccessResourceType, resourceIds: readonly string[], level: AccessLevel): Promise<Set<string>>
  /** The resource's grants; the actor needs view. */
  listGrants(actorId: string, resourceType: AccessResourceType, resourceId: string, chain?: AccessResourceChain): Promise<AccessGrant[]>
  /** Replaces the full set; the actor needs manage. */
  setGrants(actorId: string, resourceType: AccessResourceType, resourceId: string, grants: readonly AccessGrantInput[], chain?: AccessResourceChain): Promise<AccessGrant[]>
  /** The first grants of a resource the creator just made; refused once any exist. */
  initializeGrants(creatorId: string, resourceType: AccessResourceType, resourceId: string, grants: readonly AccessGrantInput[], chain?: AccessResourceChain): Promise<AccessGrant[]>
  /** Every grant on any of these resources (company-level read, no actor: a reporter such as the brain reconcile). */
  grantsOn(targets: ReadonlyArray<{ resourceType: AccessResourceType; resourceId: string }>): Promise<AccessGrant[]>
  /** The owning module says which ids of its type exist (once, when it starts; await it before the first check). */
  registerResourceResolver(resourceType: AccessResourceType, resolve: AccessResourceResolver, resolveMany?: AccessResourceBatchResolver): Promise<void>
  /** The code of the core's access refusal, or null when `err` is not one. */
  errorCode(err: unknown): AccessErrorCode | null
}

/** What the host adds to a module's context for this service. */
export type WithAccess = { access: ModuleAccess }

/** The access service of this module's context; throws when the host injected none. */
export function accessOf(ctx: OfficialModuleContext): ModuleAccess {
  const access = (ctx as OfficialModuleContext & Partial<WithAccess>).access
  if (!access) throw new Error(`module ${ctx.moduleId}: its context has no access service (the core's module host injects ctx.access)`)
  return access
}

// ── drive on the SDK (appended): listings, participant-only folders, the system writer ──────────
/** A resource with the folders above it, nearest parent first. */
export type AccessResourceRef = { resourceType: AccessResourceType; resourceId: string; ancestors?: readonly string[] }

/** A grant subject as the contract keys it in its audit (`user:<id>`, `group:<id>`, `company`). */
export function accessSubjectKey(s: AccessSubject): string {
  return s.kind === 'user' ? `user:${s.userId}` : s.kind === 'group' ? `group:${s.groupId}` : 'company'
}

export type ModuleAccessResources = {
  /** The strongest level the user holds on each ref (keyed `type:id`; absent = none), as canAccess decides with its chain. */
  effectiveLevels(userId: string, refs: readonly AccessResourceRef[]): Promise<Map<string, AccessLevel>>
  /** The resources of these types a grant names the user on (directly, via a group or the company); `everything` for owner and admins. */
  grantedResources(
    userId: string,
    resourceTypes: readonly AccessResourceType[],
  ): Promise<{ everything: boolean; resources: Array<{ resourceType: AccessResourceType; resourceId: string }> }>
  /** Which of these folder ids are participant-only (a direct message's attachment folder). */
  participantOnlyFolders(folderIds: readonly string[]): Promise<Set<string>>
  /** The store's replace of a resource's full grant set, with no actor check (a system writer; the caller audits). */
  replaceGrants(resourceType: AccessResourceType, resourceId: string, grants: AccessGrant[], grantedBy: string): Promise<void>
  /** Records an access change in the kernel's event log, as the contract does (source `members`). */
  audit(event: { type: 'access.grants_set'; principalId: string; payload: Record<string, unknown> }): Promise<void>
}

/** What the host adds to a module's context for these. */
export type WithAccessResources = { accessResources: ModuleAccessResources }

/** The access listings of this module's context; throws when the host injected none. */
export function accessResourcesOf(ctx: OfficialModuleContext): ModuleAccessResources {
  const r = (ctx as OfficialModuleContext & Partial<WithAccessResources>).accessResources
  if (!r) throw new Error(`module ${ctx.moduleId}: its context has no access listings (the core's module host injects ctx.accessResources)`)
  return r
}
