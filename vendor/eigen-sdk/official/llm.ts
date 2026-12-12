/**
 * Model calls of an official module (plan/phase-module-repos.md, "llm"): always through the core's
 * gateway (AGENTS.md: never a direct provider call), so cost tracking stays attached. `task` must be
 * a task of the core's AI usage registry (src/lib/ai-usage/tasks.ts), else the call throws.
 */
export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

export type ChatInput = {
  /** The person the call is billed to. */
  userId: string
  messages: ChatMessage[]
  temperature?: number
  maxTokens?: number
  task: string
  /** 'memory': the content is the person's workspace — never logged. */
  contentOrigin?: 'memory'
}

export type ModuleLlm = {
  /** The gateway's chat completion (an OpenAI-shaped response: `choices[0].message.content`). */
  chat(input: ChatInput): Promise<unknown>
  /** Runs `fn` on the company's own AI provider; throws when the company has none set up. */
  onCompanyProvider<T>(fn: () => Promise<T>): Promise<T>
  /** Refuses (throws) a text with letters of a script `language` is not written in and `source` does not contain. */
  assertOutputScript(text: string, opts: { language: string; what: string; source?: string }): string
}

/**
 * Appended (contacts on the SDK): a chat input that asks for a JSON object reply (the gateway's
 * `responseFormat`; the host passes the input through unchanged). `ctx.llm.chat` accepts it.
 */
export type JsonChatInput = ChatInput & { responseFormat?: 'json_object' }

/** Walks an error's cause chain (bounded) for an error of this name (the host's classes are not shared with a module bundle). */
function namedInChain(err: unknown, name: string): Error | null {
  let current: unknown = err
  for (let guard = 0; current && guard < 8; guard += 1) {
    if (current instanceof Error && current.name === name) return current
    if (typeof current === 'object' && 'cause' in current) {
      current = (current as { cause?: unknown }).cause
      continue
    }
    break
  }
  return null
}

/** The company has no AI provider set up (the gateway's LlmNotConfiguredError, anywhere in the cause chain). */
export function isLlmNotConfigured(err: unknown): boolean {
  return namedInChain(err, 'LlmNotConfiguredError') !== null
}

/** The provider answered with an HTTP failure (the gateway's LlmHttpError itself): its status, else null. */
export function llmHttpStatus(err: unknown): number | null {
  if (!(err instanceof Error) || err.name !== 'LlmHttpError') return null
  const status = (err as Error & { status?: unknown }).status
  return typeof status === 'number' ? status : null
}

// ── wave 5 groundwork (messages/calls on the SDK, appended): speech to text ─────────────────────
import type { OfficialModuleContext } from './module'

/**
 * Speech to text through the core's gateway (the company's STT slot; $lib/server/llm/stt-client,
 * audio-upload, stt-audio): reading a voice upload from a request (the raw audio body with its MIME
 * type, or the legacy multipart form; a wrong one is a 400 from the core), the gateway's audio
 * format for a MIME type, the size limits, and the transcription itself (cost-tracked like `chat`).
 * The browser half (recorder, clip speech check, microphone, dictation) is the UI kit's voice part.
 * The host injects `ctx.speech`; `speechOf(ctx)` reads it and fails loud without one.
 */
export type SpeechAudioUpload = { bytes: Uint8Array; mimeType: string; language?: string }

export type SpeechAudio = {
  bytes: Uint8Array
  /** The gateway's format (`formatFromMime`). */
  format: string
  /** ISO-639-1, only when a person chose it — never a default. */
  language?: string
  /** Spelling/vocabulary context; never forces a language. */
  prompt?: string
}

export type ModuleSpeech = {
  /** The voice upload of a request, at most `maxBytes`; a missing, empty, too large or unsupported one is a 400. */
  readAudioUpload(request: Request, maxBytes: number): Promise<SpeechAudioUpload>
  /** The gateway's audio format for a MIME type, null when unsupported. */
  formatFromMime(mime: string): string | null
  /** The core's limits: any upload, one voice message's length and size. */
  limits: { maxAudioBytes: number; clipMaxSeconds: number; clipMaxAudioBytes: number }
  /** The transcript ('' = no speech). `task` is a task of the core's AI usage registry. */
  transcribe(input: { userId: string; audio: SpeechAudio; task: string; contentOrigin?: 'memory' }): Promise<string>
}

/** What the host adds to a module's context for this service. */
export type WithSpeech = { speech: ModuleSpeech }

/** The speech service of this module's context; throws when the host injected none. */
export function speechOf(ctx: OfficialModuleContext): ModuleSpeech {
  const speech = (ctx as OfficialModuleContext & Partial<WithSpeech>).speech
  if (!speech) throw new Error(`module ${ctx.moduleId}: its context has no speech service (the core's module host injects ctx.speech)`)
  return speech
}

// ── appended (brand on the SDK): files with a message, and a session pin ───────────────────────

/** A file sent with a user message's text (the gateway's ChatAttachment): an image or a PDF, base64. */
export type ChatAttachment =
  | { type: 'image'; mime: 'image/png' | 'image/jpeg' | 'image/webp'; base64: string }
  | { type: 'pdf'; filename: string; base64: string }

/** A message that may carry files (user messages only, as the gateway reads them). */
export type ChatMessageWithAttachments = ChatMessage & { attachments?: ChatAttachment[] }

/**
 * A JSON-mode chat input whose messages may carry files, optionally pinned to one provider session
 * (`aiSessionId`, warm prompt cache on OpenRouter). `ctx.llm.chat` accepts it: the host passes the
 * whole input through to the gateway (official-sdk.ts proves the gateway takes these fields).
 */
export type AttachmentChatInput = Omit<JsonChatInput, 'messages'> & {
  messages: ChatMessageWithAttachments[]
  aiSessionId?: string
}

/** Appended (brand on the SDK): the provider did not answer in time (the gateway's LlmTimeoutError, anywhere in the cause chain). */
export function isLlmTimeout(err: unknown): boolean {
  return namedInChain(err, 'LlmTimeoutError') !== null
}

// ── messages on the SDK (appended): embeddings ─────────────────────────────────────────────────
/**
 * Text embeddings through the core's gateway (the company's embedding model; cost-tracked for
 * `userId` under `task`, a task of the core's AI usage registry). One vector per input, in order.
 * The host injects `ctx.embeddings`; `embeddingsOf(ctx)` reads it and fails loud without one.
 */
export type ModuleEmbeddings = {
  embed(userId: string, inputs: string[], task: string): Promise<number[][]>
}

/** What the host adds to a module's context for this service. */
export type WithEmbeddings = { embeddings: ModuleEmbeddings }

/** The embedding service of this module's context; throws when the host injected none. */
export function embeddingsOf(ctx: OfficialModuleContext): ModuleEmbeddings {
  const embeddings = (ctx as OfficialModuleContext & Partial<WithEmbeddings>).embeddings
  if (!embeddings) throw new Error(`module ${ctx.moduleId}: its context has no embedding service (the core's module host injects ctx.embeddings)`)
  return embeddings
}

// ── calls on the SDK (appended): a model reply without text (moved from the core's
// src/lib/server/llm/empty-reply.ts, which re-exports it and keeps the report builder). A module's
// route builds the report with pageHost().errorReport(err, { attempted, plain: () =>
// emptyReplySentence(e.emptyCause), nextSteps: emptyReplyNextSteps(e.emptyCause) }).
/**
 * Why a model turn ended without text (wish c37fcfe6, 2026-11-28: "The assistant did not produce
 * a response." told nobody why or what to change). Read from the model's own structured stop
 * reason (pi-ai `stopReason`, the gateway's `finish_reason`), never from message text; every
 * cause has a sentence for the person (what happened, what to do) and next steps for the agent.
 */
export const EMPTY_REPLY_CAUSES = [
  /** The reply hit the output-token limit before any text (finish_reason length). */
  'output_limit',
  /** The provider's content filter withheld the reply (finish_reason content_filter). */
  'content_filter',
  /** The model call failed (stopReason error) — the provider's error is the detail. */
  'provider_error',
  /** The turn ended on a tool call: the agent loop ran out of steps before writing an answer. */
  'tool_loop_limit',
  /** The turn was stopped (aborted) before it answered. */
  'aborted',
  /** The model finished normally (stop) and wrote nothing. */
  'no_text',
] as const
export type EmptyReplyCause = (typeof EMPTY_REPLY_CAUSES)[number]

/** The structured fields of the final assistant message (pi-ai AssistantMessage). */
export type FinalMessageStop = { stopReason?: string; rawStopReason?: string; errorMessage?: string }

/** The cause, from the final message's stop fields (a closed mapping; an unknown stop reason fails loud). */
export function emptyReplyCause(stop: FinalMessageStop): EmptyReplyCause {
  if (stop.rawStopReason === 'content_filter') return 'content_filter'
  switch (stop.stopReason) {
    case 'length':
      return 'output_limit'
    case 'error':
      return 'provider_error'
    case 'toolUse':
      return 'tool_loop_limit'
    case 'aborted':
      return 'aborted'
    case 'stop':
    case undefined:
      return 'no_text'
    default:
      throw new Error(`a model turn ended with an unknown stop reason "${stop.stopReason}"`)
  }
}

const SENTENCE: Record<EmptyReplyCause, string> = {
  output_limit:
    'I ran out of room before I could write an answer (the reply hit its length limit). Ask for less at once — one question, or a shorter result — and I will answer.',
  content_filter:
    "The AI provider's content filter held back my answer. Rephrase the request without the part that could read as unsafe, and send it again.",
  provider_error: 'The AI model call failed, so I have no answer. Try again in a moment; if it keeps failing, the error below is what to give the team.',
  tool_loop_limit:
    'I used all my steps on looking things up and ran out before writing the answer. Ask for one thing at a time, or name where to look, and I will answer.',
  aborted: 'This turn was stopped before I answered. Send the message again if you still need the answer.',
  no_text: 'The AI model ended its turn without writing anything. Send the message again; if it happens again, rephrase it or split it into smaller questions.',
}

const AGENT_STEPS: Record<EmptyReplyCause, string[]> = {
  output_limit: [
    "The final model call stopped on finish_reason length before any text: the completion budget (maxTokens, DEFAULT_CHAT_MAX_TOKENS in src/lib/server/llm/llm-client.ts) was used up, often by a huge tool result or by reasoning tokens. Check the turn's AI usage row (completion tokens) and shorten the context it was given; do not just raise the limit.",
  ],
  content_filter: [
    "The provider returned finish_reason content_filter. Nothing to fix in code unless the system prompt or a tool result triggered it: check the turn's trace for the input that did.",
  ],
  provider_error: [
    'The final assistant message has stopReason error; `cause` carries the provider error. Check the gateway (src/lib/server/llm/llm-client.ts) log line for the same trace and the provider status.',
  ],
  tool_loop_limit: [
    'The durable turn ended on a tool call without a final text answer (the loop hit its step limit). Look at the trace: a tool that keeps failing or returning too little makes the agent loop; fix that tool or its description.',
  ],
  aborted: ['The run was aborted (edit-and-resend, shutdown). Nothing to fix unless it happens without a person stopping it.'],
  no_text: [
    'The model returned finish_reason stop with empty content. Check the turn trace (the last request\'s messages); repeated empty answers from one model are a pool question (src/lib/server/llm/model-pool.ts), not a prompt patch.',
  ],
}

export class EmptyReplyError extends Error {
  constructor(
    readonly emptyCause: EmptyReplyCause,
    /** The provider's own error text (provider_error), kept for the agent report. */
    readonly detail?: string,
  ) {
    super(`the model turn ended without an answer: ${emptyCause}${detail ? ` (${detail})` : ''}`)
    this.name = 'EmptyReplyError'
  }
}

/**
 * The EmptyReplyError in an error's cause chain (a durable run wraps it), or null. Recognised by its
 * name and cause, not `instanceof`: a module bundle carries its own copy of the class.
 */
export function findEmptyReplyError(err: unknown): EmptyReplyError | null {
  let cur: unknown = err
  for (let i = 0; i < 8 && cur instanceof Error; i++) {
    if (cur.name === 'EmptyReplyError' && (EMPTY_REPLY_CAUSES as readonly unknown[]).includes((cur as { emptyCause?: unknown }).emptyCause))
      return cur as EmptyReplyError
    cur = cur.cause
  }
  return null
}

/** What a coding or ops agent does about it (the agent report's next steps). */
export function emptyReplyNextSteps(cause: EmptyReplyCause): string[] {
  return [...AGENT_STEPS[cause]]
}

/** What the person reads: the cause and what to change. */
export function emptyReplySentence(cause: EmptyReplyCause): string {
  return SENTENCE[cause]
}

// ── drive on the SDK (appended): looking at images and PDFs (embeddings: `embeddingsOf`, messages') ──
/** An image type a vision model reads. */
export type ImageMime = 'image/png' | 'image/jpeg' | 'image/webp'

/** An image's type from its format signature (never its name): PNG, JPEG or WebP, else null. */
export function detectImageMime(bytes: Uint8Array): ImageMime | null {
  const at = (i: number) => bytes[i]
  if (bytes.length >= 8 && at(0) === 0x89 && at(1) === 0x50 && at(2) === 0x4e && at(3) === 0x47) return 'image/png'
  if (bytes.length >= 3 && at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff) return 'image/jpeg'
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.subarray(8, 12)) === 'WEBP'
  )
    return 'image/webp'
  return null
}

/** True when the bytes start with a PDF signature. */
export function isPdfBytes(bytes: Uint8Array): boolean {
  return bytes.length >= 5 && String.fromCharCode(...bytes.subarray(0, 5)) === '%PDF-'
}

/** The vision model could not read the file (the host's VisionReadError, by name): its message is for the person. */
export function isVisionReadError(err: unknown): err is Error {
  return err instanceof Error && err.name === 'VisionReadError'
}

export type ModuleVision = {
  /**
   * The core's `llmLookAt`: the file goes to a model of the company's pool that reads images
   * (the chat model itself when it does), through the gateway, its cost on `userId` under `task`.
   */
  lookAt(input: { userId: string; task: string; name: string; attachment: ChatAttachment; question?: string }): Promise<{ text: string; model: string | null }>
}

/** What the host adds to a module's context for vision. */
export type WithVision = { vision: ModuleVision }

/** The vision service of this module's context; throws when the host injected none. */
export function visionOf(ctx: import('./module').OfficialModuleContext): ModuleVision {
  const vision = (ctx as import('./module').OfficialModuleContext & Partial<WithVision>).vision
  if (!vision) throw new Error(`module ${ctx.moduleId}: its context has no vision service (the core's module host injects ctx.vision)`)
  return vision
}
