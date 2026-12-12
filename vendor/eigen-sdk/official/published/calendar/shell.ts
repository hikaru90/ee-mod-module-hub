// Published by the calendar module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/calendar/ (published.spec), and the core reads it from there.
// The page's load and form actions, plus the Google/Microsoft OAuth callback (two-way sync).
export const shell = {
  module: 'calendar',
  routes: {
    page: '/m/calendar',
    api: [
      '/api/calendar'
    ]
  },
  icon: 'calendar-days',
  blurb: 'Your appointments by day, week and month, and when colleagues are free.',
  events: {
    'calendar.call_added': {
      module: 'calendar',
      payload: null
    },
    'calendar.call_guests_invited': {
      module: 'calendar',
      payload: null
    },
    'calendar.booking_page_created': {
      module: 'calendar',
      payload: null
    },
    'calendar.booking_page_updated': {
      module: 'calendar',
      payload: null
    },
    'calendar.booking_made': {
      module: 'calendar',
      payload: null
    },
    'calendar.call_removed': {
      module: 'calendar',
      payload: null
    },
    'calendar.default_visibility_set': {
      module: 'calendar',
      payload: null
    },
    'calendar.event_created': {
      module: 'calendar',
      payload: null
    },
    'calendar.event_deleted': {
      module: 'calendar',
      payload: null
    },
    'calendar.event_updated': {
      module: 'calendar',
      payload: null
    },
    'calendar.proposal_accepted': {
      module: 'calendar',
      payload: null
    },
    'calendar.proposal_dismissed': {
      module: 'calendar',
      payload: null
    },
    'calendar.proposal_filed': {
      module: 'calendar',
      payload: null
    },
    'calendar.reminder_set': {
      module: 'calendar',
      payload: null
    },
    'calendar.week_numbers_set': {
      module: 'calendar',
      payload: null
    },
    'calendar.week_view_set': {
      module: 'calendar',
      payload: null
    },
    'calendar.show_colleagues_set': {
      module: 'calendar',
      payload: null
    },
    'calendar.work_days_set': {
      module: 'calendar',
      payload: null
    },
    'calendar.sync_connected': {
      module: 'calendar',
      payload: null
    },
    'calendar.sync_disconnected': {
      module: 'calendar',
      payload: null
    },
    'calendar.sync_conflict': {
      module: 'calendar',
      payload: null
    }
  }
} as const
