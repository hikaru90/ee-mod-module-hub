// Published by the demo module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/demo/ (published.spec), and the core reads it from there.
export const shell = {
  module: 'demo',
  routes: null,
  icon: null,
  blurb: null,
  events: {
    'demo.guest_access_changed': {
      module: 'demo',
      payload: null
    }
  }
} as const
