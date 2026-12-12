import type postgres from 'postgres'

/**
 * Data access of an official module (plan/phase-module-repos.md R4). Call these where the query
 * runs; both throw in a process without a database (the CLI, specs), never answer a stand-in.
 *
 *  - `db()`: the module's own connection — its login role on its own schema `mod_<id>`, where its
 *    migrations (`migrations/*.sql`) create its tables, and where the host moves the tables a core
 *    migration once created for it (src/lib/server/module-db-adopt.ts) before the module loads.
 *    The target for every module. A member's rows here are deleted by the module's own
 *    `lifecycle.memberRemoved` (lifecycle.ts), never by a foreign key to the core.
 *  - `companyTables()`: LEGACY. The app's pooled connection to company-level tables (no row-level
 *    security), for an official module whose tables still live in the company schema. Recap, the
 *    first such module, no longer uses it (its tables are adopted into mod_recap); it stays only
 *    for the modules still being extracted (plan/module-repos-inventory.md §3) until their tables
 *    are adopted too. New code must not use it.
 */
export type ModuleData = {
  db(): postgres.Sql
  /** @deprecated Legacy path (see above): use `db()`, the module's own schema. */
  companyTables(): Promise<postgres.Sql>
}

// ── drive step 4 (appended): the request's own company handle (legacy tables) ──────────────────
/**
 * LEGACY, like `companyTables()`: for a module whose tables still live in the company schema
 * (Drive, until its tables can be adopted; plan/progress.md). Inside a request (or a person's
 * scoped run) it is that request's own connection — one connection per request, as the core's
 * stores use it (the 2026-12-03 pool incident) — and outside one the pooled handle.
 */
export type ModuleCompanyHandle = { current(): Promise<import('postgres').Sql> }

/** What the host adds to a module's context for it. */
export type WithCompanyHandle = { companyHandle: ModuleCompanyHandle }

/** The request-scoped company handle of this module's context; throws when the host injected none. */
export function companyHandleOf(ctx: import('./module').OfficialModuleContext): ModuleCompanyHandle {
  const h = (ctx as import('./module').OfficialModuleContext & Partial<WithCompanyHandle>).companyHandle
  if (!h) throw new Error(`module ${ctx.moduleId}: its context has no company handle (the core's module host injects ctx.companyHandle)`)
  return h
}
