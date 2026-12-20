import type { VoiceFailure } from './voice-message'
import { m } from '../paraglide/messages.js'
import { chosenMicrophoneMessage } from './microphone'

/** The failure sentences, read in the reader's language at each use. */
export const VOICE_FAILURE_TEXT = {
  get permission() {
    return m.voice_failure_permission()
  },
  get microphone() {
    return m.voice_failure_microphone()
  },
  get recorder() {
    return m.voice_failure_recorder()
  },
  get interrupted() {
    return m.voice_failure_interrupted()
  },
  get empty() {
    return m.voice_failure_empty()
  },
  get transcribe() {
    return m.voice_failure_transcribe()
  },
}

/**
 * The plain sentence for a failed voice message. The server's own words are shown only where
 * they say something the person can act on — a rejected upload that names its limit (400) or
 * a company without an AI provider (503, "the owner sets it up under Settings → AI provider");
 * anything else a provider or the network said stays in the logs.
 */
export function voiceFailureMessage(failure: VoiceFailure): string {
  switch (failure.reason) {
    case 'recorder':
    case 'interrupted':
      return failure.retryable ? m.voice_interrupted_kept() : VOICE_FAILURE_TEXT[failure.reason]
    case 'permission':
    case 'microphone':
    case 'empty':
      return VOICE_FAILURE_TEXT[failure.reason]
    case 'no-microphone':
      return m.voice_no_microphone()
    case 'chosen-microphone':
      return chosenMicrophoneMessage(failure.detail ?? null)
    case 'request':
      return (failure.status === 400 || failure.status === 503) && failure.detail
        ? failure.detail
        : VOICE_FAILURE_TEXT.transcribe
  }
}
