// Published by the website module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/website/ (published.spec), and the core reads it from there.
// Events: also ee's watchdog notice (src/lib/server/substrate/watchdog-notice.ts) is filed under website.
export const shell = {
  module: 'website',
  routes: {
    page: '/m/website',
    api: [
      '/api/website',
      '/api/github'
    ],
    webhooks: {
      '/api/github/webhook': {
        caller: 'GitHub (the connected GitHub App)',
        policy: 'refuse',
        why: 'A push must not deploy while Website is off; GitHub keeps the failed delivery, so it can be redelivered once Website is on.'
      },
      '/api/website/contact': {
        caller: 'Visitors of the company website (contact form)',
        policy: 'refuse',
        why: 'Nothing is stored while Website is off; the visitor’s form gets a clear error instead of a silent loss.'
      }
    }
  },
  icon: 'globe',
  blurb: 'Your apps and company site: connect code from GitHub, publish it and manage its addresses.',
  events: {
    'substrate.watchdog_restarted': {
      module: 'website',
      payload: null
    },
    'website.contact.captured': {
      module: 'website',
      payload: null
    }
  }
} as const
