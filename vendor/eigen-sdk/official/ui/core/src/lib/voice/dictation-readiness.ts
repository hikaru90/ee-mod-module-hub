/**
 * What dictation is missing before it can work (shared by the server check and every mic).
 * Speech-to-text runs on the company's speech-to-text slot, where every other slot runs:
 * - `endpoint_key`: the company uses its own key, and the owner saved no endpoint and key.
 * - `platform_key`: "Use eigenInference" is on, and this server has no eigenInference
 *   (`PLATFORM_LLM_*`).
 */
export type SpeechMissing = 'endpoint_key' | 'platform_key'
export type SpeechReadiness = { ready: true } | { ready: false; missing: SpeechMissing }

/** The sentence a disabled mic and the settings page show. */
export const DICTATION_MISSING_MESSAGE: Record<SpeechMissing, string> = {
  endpoint_key:
    'Dictation needs the company’s endpoint and key. The company owner adds them in Settings → AI provider → Advanced.',
  platform_key:
    'Dictation isn’t set up on this server yet: eigenInference is not connected. An owner or admin can use the company’s own key under Settings → AI provider → Advanced.',
}

/** What the mic says in a browser that cannot record audio. */
export const DICTATION_UNSUPPORTED_MESSAGE = 'Voice input is not available in this browser'

/**
 * dictation = speech to text (one model, live previews included); voice = the assistant speaking.
 */
export type SpeechFeature = 'dictation' | 'voice'
/** One speech model's live endpoints on OpenRouter, or why that could not be checked. */
export type SpeechModelStatus =
  | { feature: SpeechFeature; model: string; endpoints: number; providers: string[] }
  | { feature: SpeechFeature; model: string; error: string }
