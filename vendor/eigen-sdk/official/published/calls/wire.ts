// Published by the calls module (plan/phase-module-repos.md R5): the wire formats /api/calls and the
// call pages send the browser. Types only; imports nothing. The SDK carries a byte copy in
// contracts/sdk/official/published/calls/ (published.spec); the core's $lib/calls/wire re-exports it
// (the shell's ring layer reads the same definitions).
/** Where a call happens: a DM, a channel, or a meeting of its own. */
export type CallContextKind = 'dm' | 'channel' | 'meeting'

/** Whether a guest's link opens now. */
export type GuestLinkStatus = 'ok' | 'too_early' | 'expired' | 'over' | 'revoked'

/** A pasted image in a call's chat, without its bytes. */
export type ChatImageInfo = { id: string; name: string; mime: string; size: number }

export type TranscriptSegmentDto = {
  seq: number
  speakerId: string
  speakerKind: 'member' | 'guest'
  speakerName: string
  startedAt: string
  endedAt: string
  text: string
}

/** One line of a call's chat, as the people in the call read it. */
export type CallChatMessageDto = {
  seq: number
  /** A user id, or guest:<id>. */
  authorId: string
  authorKind: 'member' | 'guest'
  authorName: string
  body: string
  /** A pasted image (wish 4fbf9991): its bytes via the chat's image route; the body is then empty. */
  image: ChatImageInfo | null
  createdAt: string
}

/** One read of a call's chat (arrival order); hasMore: read on from the last seq. */
export type CallChatPage = { messages: CallChatMessageDto[]; hasMore: boolean }

/** A call's transcript as someone who was in it reads it — with what was written in its chat. */
export type CallTranscriptDto = { call: CallDto; segments: TranscriptSegmentDto[]; chat: CallChatMessageDto[] }

export type GuestInvitation = {
  guestId: string
  email: string
  /** The personal guest link (or the other provider's link) — shown to the host once, to copy. */
  url: string
  emailed: boolean
  /** Why the email did not go out (sending failed); null when sent or when email is not set up. */
  error: string | null
}

export type ScheduleResult = {
  call: CallDto
  invitations: GuestInvitation[]
  /** Company email is set up; false → nothing was emailed, the links are there to copy. */
  mailConfigured: boolean
  /** Which way the invitations went (wish 69d2a3f1): the host's own mailbox (in their Sent), company mail, or none. */
  sentFrom: 'mailbox' | 'company' | null
  /**
   * Wish 1f63200c: the call in its host's calendar — placed, Calendar not running here (`off`),
   * or the calendar refused (the call stands; the sentence says why it is not in the calendar).
   * Absent for invitations to an existing call (calls.invite_guests).
   */
  calendar?: CallCalendarPlacement
}

export type CallCalendarPlacement = { state: 'placed' } | { state: 'off' } | { state: 'failed'; error: string }

/** What the public guest page shows for a link. */
export type GuestPageView = {
  status: GuestLinkStatus
  title: string
  hostName: string
  companyName: string | null
  /** The booked slot; for a call that is on now (`onNow`), its start and the link's latest end. */
  scheduledStart: string
  scheduledEnd: string
  /** A call that rings (1:1, channel, instant) and is on right now: no booked time to show. */
  onNow: boolean
  opensAt: string
  closesAt: string
  /** The name the guest gave last time. */
  name: string | null
  /** The guest's participant id in the call (their LiveKit identity). */
  identity: string
}

export type GuestJoinDto = { identity: string; call: CallDto; token: CallTokenDto }

export type CallParticipantDto = {
  userId: string
  name: string
  /** Someone outside the company (shown "Guest"). */
  guest: boolean
  response: 'accepted' | 'declined' | 'none'
  joinedAt: string | null
  leftAt: string | null
  inRoom: boolean
  /** Their own microphone is transcribed (consent per person, on by default). */
  transcribing: boolean
}

export type CallDto = {
  id: string
  contextKind: CallContextKind
  contextId: string | null
  title: string
  startedBy: string
  startedByName: string
  /** cancelled: a planned meeting its organiser called off (calls.cancel). */
  state: 'scheduled' | 'ringing' | 'active' | 'ended' | 'missed' | 'declined' | 'cancelled'
  startedAt: string
  /** When someone other than the caller first joined (the call's duration starts here). */
  answeredAt: string | null
  endedAt: string | null
  /** The ring window closes here (the incoming-call toast hides itself then). */
  ringUntil: string
  participants: CallParticipantDto[]
  /** A windowed meeting's slot; null for calls that ring. */
  scheduledStart: string | null
  scheduledEnd: string | null
  /** When a windowed meeting closes for joining (scheduled end + 15 min). */
  closesAt: string | null
  /** Another provider's call link: join there. */
  externalUrl: string | null
  /**
   * The call-wide transcription switch (wish b9b5527f): null while on; when
   * off, who turned it off. Off: no microphone in the call is transcribed.
   */
  transcriptionOff: { by: string; byName: string } | null
  /** People invited from outside (empty in a guest's own view). */
  guests: CallGuestDto[]
  /** The Company Brain (off unless someone in the call switched it on). */
  brain: CallBrainDto
  /** The call's agenda (wish round 12-10): its points in order, the running one with its time cut. */
  agenda: CallAgendaPointDto[]
}

/** One agenda point as everyone in the call sees it (modules/calls/agenda.ts). */
export type CallAgendaPointDto = {
  id: string
  title: string
  plannedMinutes: number | null
  /** When it was started (the time cut into it); null: not yet. */
  startedAt: string | null
  /** When it was cut off; null while running or not yet started. */
  endedAt: string | null
  doneAt: string | null
  /** Who ticked it: a person's name, or null when the transcript did (doneByTranscript). */
  doneByName: string | null
  doneByTranscript: boolean
}

/** A Brain answer its asker shared with the call. */
export type SharedBrainAnswerDto = {
  id: string
  askedBy: string
  askedByName: string
  question: string
  answer: string
  askedAt: string
  sharedAt: string
}

/** The Company Brain in this call, as everyone in it sees it. */
export type CallBrainDto = {
  /** It is listening right now (the indicator everyone in the call sees). */
  listening: boolean
  /** Who switched it on (this stretch); null while off. */
  by: string | null
  byName: string | null
  since: string | null
  /** Members who switched it on in this call: the recap is offered to them. Empty in a guest's view. */
  turnedOnBy: string[]
  /** Answers shared with the call. Empty in a guest's view: the company's knowledge stays with its people. */
  shared: SharedBrainAnswerDto[]
}

/** One answer of the Brain, as its asker (alone) sees it. */
export type BrainAnswerDto = { id: string; question: string; answer: string; askedAt: string; shared: boolean }

export type CallGuestDto = { id: string; email: string; name: string | null; revoked: boolean; joined: boolean; inRoom: boolean }

export type CallTokenDto = { url: string; room: string; identity: string; token: string; expiresAt: string }

