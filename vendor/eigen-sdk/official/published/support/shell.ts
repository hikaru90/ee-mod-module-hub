// Published by the support module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/support/ (published.spec), and the core reads it from there.
// Its pages' load and actions only; the visitor surface (widget, chat page, endpoints) is the module's public surface under /pub/support (plan §7).
export const shell = {
  module: 'support',
  routes: {
    page: '/m/support',
    api: []
  },
  icon: 'life-buoy',
  blurb: 'A chat on your website, answered by AI, handed to the person on duty when a paying customer needs one.',
  events: {
    'support.conversation_started': {
      module: 'support',
      payload: null
    },
    'support.escalated': {
      module: 'support',
      payload: null
    },
    'support.taken_over': {
      module: 'support',
      payload: null
    },
    'support.closed': {
      module: 'support',
      payload: null
    },
    'support.gap_found': {
      module: 'support',
      payload: null
    }
  }
} as const
