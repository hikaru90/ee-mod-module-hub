// Published by the crm module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/crm/ (published.spec), and the core reads it from there.
// Its pages' load and actions only (/m/crm, a record, the fields); every action is a crm.* tool.
// The icon (lucide `handshake`) is new to the core's SHELL_ICONS: it is added there and in
// src/lib/shell/module-icon.ts together with this file's byte copy.
export const shell = {
  module: 'crm',
  routes: {
    page: '/m/crm',
    api: []
  },
  icon: 'handshake',
  blurb: 'People, companies and deals with your own fields, pipelines and saved views — kept current by who your team talks to.',
  events: {
    'crm.record_created': {
      module: 'crm',
      payload: null
    },
    'crm.record_updated': {
      module: 'crm',
      payload: null
    },
    'crm.stage_changed': {
      module: 'crm',
      payload: null
    },
    'crm.list_entry_added': {
      module: 'crm',
      payload: null
    }
  }
} as const
