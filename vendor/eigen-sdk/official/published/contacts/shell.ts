// Published by the contacts module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/contacts/ (published.spec), and the core reads it from there.
// Inside the Email area (Email → Contacts); /m/contacts/** redirects there.
export const shell = {
  module: 'contacts',
  routes: {
    page: '/m/email/people',
    api: [
      '/api/contacts'
    ]
  },
  icon: 'contact',
  blurb: null,
  events: {
    'contacts.contact_logged': {
      module: 'contacts',
      payload: null
    },
    'contacts.created': {
      module: 'contacts',
      payload: null
    },
    'contacts.default_visibility_set': {
      module: 'contacts',
      payload: null
    },
    'contacts.deleted': {
      module: 'contacts',
      payload: null
    },
    'contacts.imported': {
      module: 'contacts',
      payload: null
    },
    'contacts.sharing_changed': {
      module: 'contacts',
      payload: null
    },
    'contacts.updated': {
      module: 'contacts',
      payload: null
    }
  }
} as const
