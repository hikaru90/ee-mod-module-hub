import { m } from '../paraglide/messages.js'

/**
 * What dictation is missing before it can work (shared by the server check and every mic).
 * Speech-to-text runs on the company's speech-to-text slot, where every other slot runs:
 * - `endpoint_key`: the company uses its own key, and the owner saved no endpoint and key.
 * - `platform_key`: "Use eigenInference" is on, and this server has no eigenInference
 *   (`PLATFORM_LLM_*`).
 */
export type SpeechMissing = 'endpoint_key' | 'platform_key'
export type SpeechReadiness = { ready: true } | { ready: false; missing: SpeechMissing }

/** The sentence a disabled mic and the settings page show, read in the reader's language at each use. */
export const DICTATION_MISSING_MESSAGE: Readonly<Record<SpeechMissing, string>> = {
  get endpoint_key() {
    return m.voice_dictation_missing_endpoint_key()
  },
  get platform_key() {
    return m.voice_dictation_missing_platform_key()
  },
}

/** What the mic says in a browser that cannot record audio (English; the mic shows {@link dictationUnsupportedMessage}). */
export const DICTATION_UNSUPPORTED_MESSAGE = 'Voice input is not available in this browser'

/** {@link DICTATION_UNSUPPORTED_MESSAGE} in the reader's language. */
export function dictationUnsupportedMessage(): string {
  return m.voice_dictation_unsupported()
}

/**
 * dictation = speech to text (one model, live previews included); voice = the assistant speaking.
 */
export type SpeechFeature = 'dictation' | 'voice'
/** One speech model's live endpoints on OpenRouter, or why that could not be checked. */
export type SpeechModelStatus =
  | { feature: SpeechFeature; model: string; endpoints: number; providers: string[] }
  | { feature: SpeechFeature; model: string; error: string }
