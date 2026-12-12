/**
 * Dashboard contributions (plan/phase-module-repos.md, "ports/embeds"): a module declares the
 * dashboard section it contributes — its id, after which section it sits by default and its default
 * width — in its `published/dashboard.ts`; the SDK carries a byte copy (`published/<module>/`) and
 * the core's dashboard (src/lib/dashboard/sections.ts) places every published section among its own.
 * The kernel renders the section; the module supplies its data through its read tools.
 */

/** How wide a section sits in the dashboard's 4-column grid. */
export const SECTION_WIDTHS = ['full', 'half', 'quarter'] as const
export type SectionWidth = (typeof SECTION_WIDTHS)[number]

export type DashboardSectionContribution = {
  /** The section id (unique on the dashboard; by convention the module id). */
  id: string
  /** The module whose activation shows or hides it. */
  module: string
  /** The section it follows in the default order. */
  after: string
  width: SectionWidth
}

/** The query parameter that names the section a link lands on: the dashboard scrolls it into view. */
export const SECTION_FOCUS_PARAM = 'section'

/** A link to one dashboard section (a notification whose content lives on the dashboard opens here). */
export const dashboardSectionHref = (id: string): string => `/?${SECTION_FOCUS_PARAM}=${id}`
