// Published by the search-console module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/search-console/ (published.spec), and the core reads it from there.
// Its page's load and actions only; Google's sign-in comes back on the core's generic /api/oauth callback.
export const shell = {
  module: 'search-console',
  routes: {
    page: '/m/search-console',
    api: []
  },
  icon: 'search',
  blurb: 'Your numbers from Google and Bing search: clicks, impressions, CTR and position per page and query.',
  events: {}
} as const
