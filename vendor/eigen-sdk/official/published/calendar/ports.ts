// Published by the calendar module (plan/phase-module-repos.md R5): the types of its ports. Imports
// nothing; the SDK carries a byte copy in contracts/sdk/official/published/calendar/ (published.spec).
// The core reads them through $lib/ports/calendar, which re-exports this copy.

/**
 * Ports Calendar provides (plan/phase-module-releases.md §11): types only.
 *
 * - `calendar.mail-scan`: the inbox ingest hands each stored mail to Calendar, which queues the
 *   reading of a personal Inbox's mail for an agreed appointment (plan/calendar.md K7).
 * - `calendar.reminders`: the core's job-queue tick sends the reminders due before people's
 *   events (plan/calendar.md K3), while Calendar is switched on.
 * - `calendar.call-events`: Calls places a call set up in it (New call, calls.schedule) in its
 *   host's calendar, with the invited colleagues as guests (wish 1f63200c).
 * - `calendar.invites`: a person's invitations received by mail as items of their notification
 *   inbox (the bell, notifications.inbox); unavailable while Calendar is off (then none).
 * - `calendar.booking-pages`: the public booking pages that are switched on, as the core's security
 *   check lists them (a page anyone can open); unavailable while Calendar is off (then none).
 */
export type StoredMailRef = {
  messageId: string
  mailbox: { id: string; kind: 'personal' | 'shared'; ownerUserId: string | null }
  folder: string
  /** The mail has a text/calendar part (an invitation, a cancellation, an answer): its content type, not its words. */
  calendarPart: boolean
}

export type CalendarInviteItem = {
  key: string
  kind: 'calendar_invite'
  title: string
  detail: string
  href: string
  at: string
}

export type CalendarInvites = {
  /** The person's invitations, new times and cancellations that still need them. */
  itemsFor(userId: string): Promise<CalendarInviteItem[]>
}

export type CalendarMailScan = {
  /** Queues the reading of a stored mail (its invitation, or an appointment in its text); false when it is not one Calendar reads. */
  queue(mail: StoredMailRef): Promise<boolean>
}

export type CalendarReminderPass = { sent: number; noDevice: number; failed: number }

export type CalendarReminders = {
  /** One pass: send every calendar reminder that is due now (each once). */
  sendDue(now?: Date): Promise<CalendarReminderPass>
}

/** A call set up in Calls, as its host's calendar event. */
export type CalendarCallEvent = {
  callId: string
  title: string
  startsAt: Date
  endsAt: Date
  timeZone: string
  /** The colleagues invited to the call (guests of the event). */
  memberIds: string[]
  /** What the host wrote for the meeting (the event's notes); null without. */
  notes?: string | null
}

export type CalendarCallEvents = {
  /** Places the call in this person's calendar; a refusal comes back as Calendar's sentence. */
  place(userId: string, event: CalendarCallEvent): Promise<{ ok: true; eventId: string } | { ok: false; message: string }>
}

/** A public booking page (`/book/<slug>`) that is switched on: what the security check names. */
export type CalendarActiveBookingPage = { id: string; title: string; slug: string }

export type CalendarBookingPages = {
  /** Every booking page that is switched on (anyone with its link can book a slot). */
  active(): Promise<CalendarActiveBookingPage[]>
}
