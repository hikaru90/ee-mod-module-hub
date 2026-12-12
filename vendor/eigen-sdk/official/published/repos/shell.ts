// Published by the repos module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/repos/ (published.spec), and the core reads it from there.
// Inside the Drive area (Drive → GitHub); /m/repos redirects there.
export const shell = {
  module: 'repos',
  routes: {
    page: '/drive/github',
    api: []
  },
  icon: null,
  blurb: null,
  events: {
    'repos.synced': {
      module: 'repos',
      payload: null
    }
  }
} as const
