// Published by the contribute module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/contribute/ (published.spec), and the core reads it from there.
// Not a plugin: its pages and API are core routes; the icon is its page header's mark.
export const shell = {
  module: 'contribute',
  routes: null,
  icon: 'wand-sparkles',
  blurb: null,
  events: {
    'contribute.proposed': {
      module: 'contribute',
      payload: null
    },
    'contribute.status_changed': {
      module: 'contribute',
      payload: null
    }
  }
} as const
