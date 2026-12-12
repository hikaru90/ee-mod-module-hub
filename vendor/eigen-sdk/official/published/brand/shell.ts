// Published by the brand module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/brand/ (published.spec), and the core reads it from there.
export const shell = {
  module: 'brand',
  routes: {
    page: '/brand',
    api: [
      '/api/brand'
    ]
  },
  icon: 'palette',
  blurb: 'How your company looks and sounds: the chosen style and everything it shapes.',
  events: {}
} as const
