// Published by the calls module (plan/phase-module-repos.md R5): the browser's client of /api/calls.
// Calls' pages use it, and so does the core's ring layer (the incoming-call toast's Accept / Decline,
// the layout's call feed). No import statement: it names the wire types of its sibling ./wire
// (published alongside, byte-copied with it into the SDK). The core's $lib/calls/client re-exports it.

export type BrainAnswerDto = import('./wire').BrainAnswerDto
export type CallBrainDto = import('./wire').CallBrainDto
export type CallChatMessageDto = import('./wire').CallChatMessageDto
export type CallChatPage = import('./wire').CallChatPage
export type CallDto = import('./wire').CallDto
export type CallTokenDto = import('./wire').CallTokenDto
export type GuestJoinDto = import('./wire').GuestJoinDto
export type ScheduleResult = import('./wire').ScheduleResult
export type SharedBrainAnswerDto = import('./wire').SharedBrainAnswerDto
export type TranscriptSegmentDto = import('./wire').TranscriptSegmentDto

/** The server's report for a coding or ops agent (the core's AgentReport, the SDK's PageAgentReport). */
export type CallAgentReport = {
  attempted: string
  tool?: string
  input?: unknown
  code?: string
  details?: unknown
  cause?: string
  nextSteps: string[]
}

/** An error as a page shows it (the core's ShownError). */
export type CallShownError = { error: string; agent: CallAgentReport | null }

function isAgentReport(v: unknown): v is CallAgentReport {
  if (!v || typeof v !== 'object') return false
  const a = v as Record<string, unknown>
  return typeof a.attempted === 'string' && Array.isArray(a.nextSteps)
}

/** What stops the call page from joining (fatal until retried). */
/** unavailable: a part of the call the server has not set up (speech to text for transcripts); the call itself works. */
/** `agent`: the server's report for a coding or ops agent (null for a browser-side failure). */
export type CallProblem = {
  kind: 'not_configured' | 'unavailable' | 'over' | 'failed'
  message: string
  agent: CallAgentReport | null
}

/**
 * A refused /api/calls request → the problem the page shows. Decided by the
 * server's error `code` (CallsError), never by its wording; the wording is
 * shown as it is (e.g. "Calls are not set up on this server").
 */
export function problemFromResponse(
  status: number,
  body: { code?: unknown; error?: unknown; agent?: unknown },
): CallProblem {
  const message =
    typeof body.error === 'string' && body.error ? body.error : `request failed (${status})`
  // As the core's shownErrorOf: a report only beside an error sentence.
  const agent = typeof body.error === 'string' && body.error !== '' && isAgentReport(body.agent) ? body.agent : null
  if (body.code === 'not_configured') return { kind: 'not_configured', message, agent }
  if (body.code === 'unavailable') return { kind: 'unavailable', message, agent }
  if (body.code === 'conflict' || body.code === 'not_found') return { kind: 'over', message, agent }
  return { kind: 'failed', message, agent }
}

/**
 * The browser's side of /api/calls (plan/video-calls.md §1 http). A refused
 * request throws CallRequestError carrying the problem decided by the
 * server's error code (e.g. not_configured → "Calls are not set up on this
 * server", shown as the server says it).
 */

/** The New call dialog's request (POST /api/calls/meetings). */
export type ScheduleCall = {
  guests: string[]
  userIds: string[]
  title: string | null
  /** Notes for the meeting (they go on its calendar event). */
  notes?: string | null
  /** ISO time; null = now. */
  startsAt: string | null
  durationMinutes: number
  externalUrl: string | null
  /** Call now with nobody invited yet: people are invited from inside the call. */
  inviteLater?: boolean
  timeZone: string
  /** The agenda (wish round 12-10); empty: none. */
  agenda?: AgendaPointInput[]
}
export type StartCall =
  | { contextKind: 'dm' | 'channel'; contextId: string }
  | { contextKind: 'meeting'; userIds: string[]; title?: string | null }

export class CallRequestError extends Error {
  constructor(readonly problem: CallProblem) {
    super(problem.message)
    this.name = 'CallRequestError'
  }
}

export type CallsClient = {
  start(input: StartCall): Promise<CallDto>
  get(id: string): Promise<CallDto>
  accept(id: string): Promise<CallDto>
  decline(id: string): Promise<CallDto>
  /** keepalive: still delivered while the page unloads (closing the tab mid-call). */
  hangup(id: string, opts?: { keepalive?: boolean }): Promise<CallDto>
  token(id: string): Promise<CallTokenDto>
  schedule(input: ScheduleCall): Promise<ScheduleResult>
  inviteGuests(id: string, guests: string[], timeZone: string): Promise<ScheduleResult>
  revokeGuest(id: string, guestId: string): Promise<CallDto>
  /**
   * One chunk of my own microphone (call transcripts): its segment, or null when it held no speech.
   * `ageMs`: how long ago its recording ended (a chunk sent again after a failure keeps its place).
   */
  transcribe(id: string, chunk: Blob, durationMs: number, ageMs?: number): Promise<TranscriptSegmentDto | null>
  /** Turn the transcription of my own microphone on or off. */
  setTranscription(id: string, on: boolean): Promise<CallDto>
  /** Turn the transcription of the whole call off or back on (everyone in it sees it). */
  setCallTranscription(id: string, on: boolean): Promise<CallDto>
  /** Delete the transcript of a call that is over, for everyone. */
  deleteTranscript(id: string): Promise<{ deleted: number }>
}

/** The Company Brain in a call (members only — a guest has none of these). */
export type BrainClient = {
  /** Switch it on or off for everyone in the call. */
  setBrain(id: string, on: boolean): Promise<CallDto>
  /** Ask it; the answer is mine alone. */
  askBrain(id: string, question: string): Promise<BrainAnswerDto>
  /** My own answers in this call. */
  myBrainAnswers(id: string): Promise<BrainAnswerDto[]>
  /** Share one of my answers with the colleagues in the call. */
  shareBrainAnswer(id: string, answerId: string): Promise<CallDto>
  /** After the call: a recap, generated now, for whoever switched it on. */
  brainRecap(id: string): Promise<string>
  /** After the call: a summary of its whole transcript, for someone who was in it and did not switch the Brain on. */
  transcriptSummary(id: string): Promise<string>
}

export function brainClient(): BrainClient {
  return {
    setBrain: (id, on) => call(`${at(id)}/brain`, { method: 'POST', body: JSON.stringify({ on }) }),
    askBrain: async (id, question) =>
      (
        await request<{ answer: BrainAnswerDto }>(`${at(id)}/brain/ask`, {
          method: 'POST',
          body: JSON.stringify({ question }),
        })
      ).answer,
    myBrainAnswers: async (id) =>
      (await request<{ answers: BrainAnswerDto[] }>(`${at(id)}/brain`)).answers,
    shareBrainAnswer: (id, answerId) =>
      call(`${at(id)}/brain/answers/${encodeURIComponent(answerId)}/share`, { method: 'POST' }),
    brainRecap: async (id) =>
      (await request<{ recap: string }>(`${at(id)}/brain/recap`, { method: 'POST' })).recap,
    transcriptSummary: async (id) =>
      (await request<{ summary: string }>(`${at(id)}/transcript/summary`, { method: 'POST' })).summary,
  }
}

/** The call's chat, a member's or a guest's side (the same two calls). */
export type ChatClient = {
  /** The chat in order after `since` (a seq; 0 = from the start). */
  readChat(id: string, since: number): Promise<CallChatPage>
  /** Write a line; the stored line comes back. */
  postChat(id: string, body: string): Promise<CallChatMessageDto>
  /** Paste an image as a line of its own (wish 4fbf9991); the stored line comes back. */
  postChatImage(id: string, file: File): Promise<CallChatMessageDto>
  /** Where a line's image is shown from (the reader's own route). */
  imageUrl(id: string, imageId: string): string
}

const imageForm = (file: File) => {
  const form = new FormData()
  form.append('file', file, file.name || 'image')
  return form
}

/** A member's chat: /api/calls/[id]/chat (the calls.chat_read / calls.chat_post tools' route). */
export function chatClient(): ChatClient {
  return {
    readChat: (id, since) => request<CallChatPage>(`${at(id)}/chat?since=${since}`),
    postChat: async (id, body) =>
      (
        await request<{ message: CallChatMessageDto }>(`${at(id)}/chat`, {
          method: 'POST',
          body: JSON.stringify({ body }),
        })
      ).message,
    postChatImage: async (id, file) =>
      (
        await request<{ message: CallChatMessageDto }>(`${at(id)}/chat/images`, {
          method: 'POST',
          body: imageForm(file),
        })
      ).message,
    imageUrl: (id, imageId) => `${at(id)}/chat/images/${encodeURIComponent(imageId)}`,
  }
}

/** A guest's chat: their link is the proof (the call id is the link's call). */
export function guestChatClient(linkToken: string): ChatClient {
  const base = `/api/calls/guest/${encodeURIComponent(linkToken)}/chat`
  return {
    readChat: (_id, since) => request<CallChatPage>(`${base}?since=${since}`),
    postChat: async (_id, body) =>
      (
        await request<{ message: CallChatMessageDto }>(base, {
          method: 'POST',
          body: JSON.stringify({ body }),
        })
      ).message,
    postChatImage: async (_id, file) =>
      (
        await request<{ message: CallChatMessageDto }>(`${base}/images`, {
          method: 'POST',
          body: imageForm(file),
        })
      ).message,
    imageUrl: (_id, imageId) => `${base}/images/${encodeURIComponent(imageId)}`,
  }
}

/** The calls the live call (ActiveCall + CallTranscription) needs; a member's or a guest's. */
export type LiveCallClient = Pick<
  CallsClient,
  'accept' | 'token' | 'hangup' | 'get' | 'transcribe' | 'setTranscription' | 'setCallTranscription'
>

/** A chunk goes as its raw audio (exempt from the CSRF origin check, like dictation) with its length in a header. */
const chunkInit = (chunk: Blob, durationMs: number, ageMs?: number): RequestInit => ({
  method: 'POST',
  body: chunk,
  headers: {
    'content-type': chunk.type || 'application/octet-stream',
    'x-chunk-duration-ms': String(Math.round(durationMs)),
    ...(ageMs !== undefined ? { 'x-chunk-age-ms': String(Math.max(0, Math.round(ageMs))) } : {}),
  },
})

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      ...init,
      // A multipart upload sets its own content type (with the boundary).
      headers:
        init.body instanceof FormData
          ? (init.headers ?? {})
          : { 'content-type': 'application/json', ...(init.headers ?? {}) },
    })
  } catch (err) {
    throw new CallRequestError({
      kind: 'failed',
      message: `could not reach the server (${err instanceof Error ? err.message : String(err)})`,
      agent: null,
    })
  }
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (!res.ok) throw new CallRequestError(problemFromResponse(res.status, body))
  return body as T
}

const at = (id: string) => `/api/calls/${encodeURIComponent(id)}`

const call = async (path: string, init?: RequestInit) =>
  (await request<{ call: CallDto }>(path, init)).call

/** One agenda point as typed (the New call dialog, the agenda editor): an id keeps an existing point. */
export type AgendaPointInput = { id?: string; title: string; plannedMinutes: number | null }

/**
 * A call's agenda (wish round 12-10), a member's or a guest's side: the time
 * cut and the tick (anyone in the call); editing the list is a member's
 * (`set`, null for a guest). Each returns the call as it is now.
 */
export type AgendaClient = {
  next(id: string, pointId?: string): Promise<CallDto>
  tick(id: string, pointId: string, done: boolean): Promise<CallDto>
  set: ((id: string, agenda: AgendaPointInput[]) => Promise<CallDto>) | null
}

/** A member's agenda: /api/calls/[id]/agenda (calls.agenda_set / agenda_next / agenda_tick). */
export function agendaClient(): AgendaClient {
  return {
    next: (id, pointId) => call(`${at(id)}/agenda/next`, { method: 'POST', body: JSON.stringify({ pointId }) }),
    tick: (id, pointId, done) => call(`${at(id)}/agenda/tick`, { method: 'POST', body: JSON.stringify({ pointId, done }) }),
    set: (id, agenda) => call(`${at(id)}/agenda`, { method: 'PUT', body: JSON.stringify({ agenda }) }),
  }
}

/** A guest's agenda: their link is the proof; a guest does not edit the list. */
export function guestAgendaClient(linkToken: string): AgendaClient {
  const base = `/api/calls/guest/${encodeURIComponent(linkToken)}/agenda`
  return {
    next: (_id, pointId) => call(`${base}/next`, { method: 'POST', body: JSON.stringify({ pointId }) }),
    tick: (_id, pointId, done) => call(`${base}/tick`, { method: 'POST', body: JSON.stringify({ pointId, done }) }),
    set: null,
  }
}

/** A planned meeting its organiser changes from the calls page: calls.cancel (wish 20c4a0ab) over /api/calls/[id]/cancel. */
export type MeetingsClient = {
  cancel(id: string): Promise<CallDto>
}

export function meetingsClient(): MeetingsClient {
  return {
    cancel: (id) => call(`${at(id)}/cancel`, { method: 'POST' }),
  }
}

export function callsClient(): CallsClient {
  return {
    start: (input) => call('/api/calls', { method: 'POST', body: JSON.stringify(input) }),
    get: (id) => call(at(id)),
    accept: (id) => call(`${at(id)}/accept`, { method: 'POST' }),
    decline: (id) => call(`${at(id)}/decline`, { method: 'POST' }),
    hangup: (id, opts) =>
      call(`${at(id)}/hangup`, { method: 'POST', keepalive: opts?.keepalive === true }),
    token: (id) => request<CallTokenDto>(`${at(id)}/token`),
    schedule: (input) =>
      request<ScheduleResult>('/api/calls/meetings', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    inviteGuests: (id, guests, timeZone) =>
      request<ScheduleResult>(`${at(id)}/guests`, {
        method: 'POST',
        body: JSON.stringify({ guests, timeZone }),
      }),
    revokeGuest: (id, guestId) =>
      call(`${at(id)}/guests/${encodeURIComponent(guestId)}`, { method: 'DELETE' }),
    transcribe: async (id, chunk, durationMs, ageMs) =>
      (
        await request<{ segment: TranscriptSegmentDto | null }>(
          `${at(id)}/transcript`,
          chunkInit(chunk, durationMs, ageMs),
        )
      ).segment,
    setTranscription: (id, on) =>
      call(`${at(id)}/transcription`, { method: 'POST', body: JSON.stringify({ on }) }),
    setCallTranscription: (id, on) =>
      call(`${at(id)}/call-transcription`, { method: 'POST', body: JSON.stringify({ on }) }),
    deleteTranscript: (id) =>
      request<{ deleted: number }>(`${at(id)}/transcript`, { method: 'DELETE' }),
  }
}

/**
 * A guest's side (the public /join/[token] page): the same calls the
 * call view needs, answered by the guest routes. "Accept" is the join with
 * the name the guest typed; the room token comes from that same join.
 */
export function guestCallsClient(linkToken: string, name: () => string): LiveCallClient {
  const base = `/api/calls/guest/${encodeURIComponent(linkToken)}`
  let joined: GuestJoinDto | null = null
  const join = async () =>
    (joined = await request<GuestJoinDto>(`${base}/join`, {
      method: 'POST',
      body: JSON.stringify({ name: name() }),
    }))
  return {
    accept: async () => (await join()).call,
    // Every (re)join asks for a fresh token: the last one may be used up or close to expiry.
    token: async () => {
      const t = joined?.token ?? (await join()).token
      joined = null
      return t
    },
    hangup: (_id, opts) =>
      call(`${base}/leave`, { method: 'POST', keepalive: opts?.keepalive === true }),
    get: () => call(base),
    transcribe: async (_id, chunk, durationMs, ageMs) =>
      (
        await request<{ segment: TranscriptSegmentDto | null }>(
          `${base}/transcript`,
          chunkInit(chunk, durationMs, ageMs),
        )
      ).segment,
    setTranscription: (_id, on) =>
      call(`${base}/transcription`, { method: 'POST', body: JSON.stringify({ on }) }),
    setCallTranscription: (_id, on) =>
      call(`${base}/call-transcription`, { method: 'POST', body: JSON.stringify({ on }) }),
  }
}

/** The error a person reads for any refused calls request. */
export const problemOf = (err: unknown): CallProblem =>
  err instanceof CallRequestError
    ? err.problem
    : { kind: 'failed', message: err instanceof Error ? err.message : String(err), agent: null }

/** A refused calls request as a page shows it: the sentence (optionally prefixed) and the server's agent report. */
export const shownProblemOf = (err: unknown, prefix = ''): CallShownError => {
  const p = problemOf(err)
  return { error: `${prefix}${p.message}`, agent: p.agent }
}
