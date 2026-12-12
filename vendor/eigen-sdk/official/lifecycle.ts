/**
 * Member lifecycle hooks of an official module (plan/phase-module-repos.md R4): a module owns its
 * data in its own schema and can hold no foreign key to the core's "user", so the core tells it
 * when a member goes, and the module deletes what it keeps about them.
 *
 * `memberRemoved` replaces what `ON DELETE CASCADE` from "user" did for tables the core created
 * (recap's member_settings and deliveries). The host calls it in the core's own removal flow
 * (members.remove), for every loaded module — switched on or off, the data exists either way —
 * BEFORE the account is deleted:
 *
 *  - it must delete every row of that member the module keeps (or anonymize it where the module
 *    keeps the row for others, the way the core anonymizes former members); nothing may silently
 *    remain (privacy);
 *  - it must be idempotent: a removal that was blocked is retried and calls it again;
 *  - it throws on failure. A failing hook BLOCKS the removal: the host logs the error with the
 *    module id, the member stays a member, and the admin sees the error and tries again. Better a
 *    removal that waits than a removed member whose data stays behind.
 */
export type MemberRemoved = {
  /** The member's user id (the id modules store as member_id). */
  memberId: string
}

export type ModuleLifecycle<Ctx> = {
  memberRemoved?: (ctx: Ctx, event: MemberRemoved) => Promise<void>
}
