// Published by the calls module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/calls/ (published.spec), and the core reads it from there.
export const shell = {
  module: 'calls',
  routes: {
    page: '/calls',
    api: [
      '/api/calls'
    ],
    webhooks: {
      '/api/calls/livekit': {
        caller: 'LiveKit (the company’s livekit-server)',
        policy: 'open',
        why: 'Room and participant ends close calls that already exist (signature-checked as always); dropping them would leave calls “live” forever. It starts nothing: with Calls off no call can start or be joined.'
      }
    }
  },
  icon: 'video',
  blurb: null,
  events: {}
} as const
