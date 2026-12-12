// Published by the recap module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/recap/ (published.spec), and the core reads it from there.
// The daily recap's settings card (Settings → Account) reads and writes through /api/recap.
export const shell = {
  module: 'recap',
  routes: {
    page: '/m/recap',
    api: [
      '/api/recap'
    ]
  },
  icon: 'sunrise',
  blurb: 'A short daily summary of what happened, sent to you.',
  events: {
    'recap.completed': {
      module: 'recap',
      payload: null
    }
  }
} as const
