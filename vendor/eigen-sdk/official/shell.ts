/**
 * Shell contributions (plan/phase-module-repos.md, "the core names no official module"): what an
 * official module tells the core's shell about itself — the routes its plugin owns, the icon of its
 * entry, the owner-facing blurb of its card, and the events it emits — in its `published/shell.ts`.
 * The SDK carries a byte copy (`published/<module>/shell.ts`, published.spec); the core reads every
 * contribution from `published/index.ts` (PUBLISHED_SHELL), so extracting a module edits no core
 * table. Every official module publishes one (published-shell.spec); `null` says "none" explicitly.
 */

/** What a provider's webhook gets while its plugin is switched off (src/lib/plugins/routes.ts). */
export type ShellWebhookRule = {
  caller: string
  policy: 'drop' | 'refuse' | 'open'
  why: string
}

/** The routes a plugin owns (the core's plugin gate and sidebar read them). */
export type ShellRoutes = {
  /** The sidebar entry's page (its href), e.g. `/drive` or `/m/<id>`. */
  page: string
  /** Further page prefixes of the plugin (besides `page` and `/m/<id>`). */
  pages?: readonly string[]
  /** API prefixes the plugin owns. */
  api: readonly string[]
  /** Provider webhooks inside the plugin's API prefixes and what they get while it is off. */
  webhooks?: Readonly<Record<string, ShellWebhookRule>>
}

/**
 * The icons a module may name for its entry (lucide names; the core's shell renders them).
 * A new one is added here and in src/lib/shell/module-icon.ts together.
 */
export const SHELL_ICONS = [
  'calendar-days',
  'contact',
  'globe',
  'handshake',
  'hard-drive',
  'life-buoy',
  'messages-square',
  'palette',
  'search',
  'sunrise',
  'users-round',
  'video',
  'wand-sparkles',
] as const
export type ShellIcon = (typeof SHELL_ICONS)[number]

/** An event the module emits (core-api events, src/lib/kernel/event-catalog.ts). */
export type ShellEvent = { module: string; payload: null }

export type ShellContribution = {
  /** The module id (its folder and release.json id). */
  module: string
  /** Its plugin's routes; `null`: the module is not a plugin (no sidebar entry, no gated routes). */
  routes: ShellRoutes | null
  /** The icon of its entry and page header; `null`: the generic box. */
  icon: ShellIcon | null
  /** The owner-facing one-line blurb of its card; `null`: the manifest description shows. */
  blurb: string | null
  /** The events it emits, by type (may be empty). */
  events: Readonly<Record<string, ShellEvent>>
}
