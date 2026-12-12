// Published by the calls module (plan/phase-module-repos.md R5): the types of the ports it provides,
// `calls.scheduler` and `calls.in-call`. Imports nothing; byte copy in the SDK; the core's
// $lib/ports/calls re-exports it.
/**
 * Ports Calls provides (plan/phase-module-releases.md §11): types only.
 *
 * `calls.scheduler`: Calendar books a call on an event through Calls' own schedule (the same
 * service call as calls.schedule and the New call dialog, as the same person), and checks that a
 * linked call is one the person is in (plan/calendar.md K3). Calls' refusals come back as values
 * (its error code and sentence), so the consumer maps them without importing Calls.
 */
export type CallsRefusalCode =
  | 'not_found'
  | 'forbidden'
  | 'invalid'
  | 'conflict'
  | 'not_configured'
  | 'unavailable'

export type CallsBooking = {
  title: string
  startsAt: Date
  durationMinutes: number
  /** Colleagues to invite. */
  memberIds: string[]
  /** People outside the company (their addresses): they get the call link by email. */
  guests: string[]
  /** The zone the invitation shows times in. */
  timeZone: string
  /** Another provider's link instead of a room of our own. */
  externalUrl: string | null
}

export type CallsScheduler = {
  /** Book a meeting as this person (calls.schedule). */
  book(
    userId: string,
    input: CallsBooking,
  ): Promise<
    | { ok: true; callId: string; invited: number }
    | { ok: false; code: CallsRefusalCode; message: string }
  >
  /** Whether the person is in this call (can see and join it). */
  canJoin(userId: string, callId: string): Promise<boolean>
  /** Invite more people outside the company to a meeting this person set up (calls.invite_guests): each gets the link by email. */
  inviteGuests(
    userId: string,
    callId: string,
    input: { guests: string[]; timeZone: string },
  ): Promise<{ ok: true; invited: number } | { ok: false; code: CallsRefusalCode; message: string }>
}

/**
 * `calls.in-call`: who is in a call right now, read from Calls' live state (its hub's frames and
 * its service), for the company presence's "In a call". `watcher()` prepares the live feed once
 * and answers a factory: each watcher reports the set of people in the room of a live call,
 * every time it changes.
 */
export type CallsInCallWatcher = {
  /** Follows exactly these members' calls: subscribes newcomers (reading their live calls), drops who left. */
  follow(memberIds: readonly string[]): Promise<void>
  /** Re-reads every call still believed live (an end missed while the feed was down). */
  reconcile(): Promise<void>
}

export type CallsInCall = {
  watcher(): Promise<(onChange: (inCall: Set<string>) => void) => CallsInCallWatcher>
}
