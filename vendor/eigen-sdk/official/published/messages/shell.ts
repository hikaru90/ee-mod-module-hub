// Published by the messages module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/messages/ (published.spec), and the core reads it from there.
export const shell = {
  module: 'messages',
  routes: {
    page: '/messages',
    api: [
      '/api/messages'
    ]
  },
  icon: 'messages-square',
  blurb: null,
  events: {
    'messages.message_moderated': {
      module: 'messages',
      payload: null
    }
  }
} as const
