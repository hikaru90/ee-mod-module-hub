/**
 * Ports between modules (plan/phase-module-repos.md R5): a module never imports another module. A
 * providing module returns `{ '<name>': impl }` from `ports(ctx)`; a consumer (a module or the core)
 * gets it at call time with `ctx.ports.get<T>(name)` — `port_unavailable` while the provider is not
 * loaded or switched off. The port's TYPE is published by its provider: `published/<module>/ports.ts`
 * (a byte copy of the provider's `published/ports.ts`), so a consumer imports the type from the SDK,
 * never the provider's code.
 */
export type PortAccess = {
  get: <T = unknown>(name: string) => Promise<T>
  /**
   * Appended (messages on the SDK): `cb` runs when the port's provider changes (a load, a version
   * swap, a rollback, switched on or off), so a long-lived subscription re-attaches. Returns the undo.
   */
  onChange: (name: string, cb: () => void) => () => void
}

export type { RecapInbox, RecapInboxItem } from './published/recap/ports'

// Appended (repos on the SDK): the GitHub repos module's port `repos.connected` (the orchestrator reads it).
export type { ConnectedRepoBrief, ReposConnectedPort } from './published/repos/ports'
export type {
  ContactsSync,
  ContactsSyncChannelType,
  ContactsSyncCursor,
  ContactsSyncEntry,
  ContactsSyncPatch,
  ContactsVocabulary,
  ContactVocabularyEntry,
} from './published/contacts/ports'
export type { ContributeInstallIdentity, ContributeInstallKey } from './published/contribute/ports'
// Appended (calendar on the SDK): the types of calendar's ports.
export type {
  CalendarActiveBookingPage,
  CalendarBookingPages,
  CalendarCallEvent,
  CalendarCallEvents,
  CalendarInviteItem,
  CalendarInvites,
  CalendarMailScan,
  CalendarReminderPass,
  CalendarReminders,
  StoredMailRef,
} from './published/calendar/ports'
