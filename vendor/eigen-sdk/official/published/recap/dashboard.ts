// Published by the recap module (plan/phase-module-repos.md): the dashboard section it contributes.
// Imports nothing; the SDK carries a byte copy in contracts/sdk/official/published/recap/
// (published.spec), and the core's dashboard places it (src/lib/dashboard/sections.ts).

/** The daily recap's section (wish b62eee0d): right after Needs you, half the grid. */
export const dashboardSections = [{ id: 'recap', module: 'recap', after: 'needs_you', width: 'half' }] as const
