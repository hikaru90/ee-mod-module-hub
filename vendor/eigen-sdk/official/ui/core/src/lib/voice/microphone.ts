/**
 * Opening the microphone for voice (dictation, voice messages, the voice input button):
 * the microphone chosen for this browser — the same choice calls use (`$lib/calls/devices`).
 *
 * Nothing chosen → the browser's default microphone. Chosen → exactly that device.
 *
 * When the chosen device cannot be opened (OverconstrainedError / NotFoundError) the choice is
 * judged only once the browser lists real devices — i.e. after the default microphone opened,
 * so permission is granted (before that, enumerateDevices hides ids and labels):
 * - still listed → the device is there but would not open: an explicit error naming it;
 * - the id no longer listed, but a device with the chosen microphone's remembered name is (browsers
 *   rotate device ids after a permission reset or an OS device change; wish 8ae3aec6) → the same
 *   microphone under its new id: the choice is updated to it and that device records;
 * - no longer listed → a stale choice (ids change across browsers, permission resets, an
 *   unplugged headset): it is cleared from Audio devices and the default microphone records,
 *   and the caller shows the person {@link STALE_MICROPHONE_NOTE} — visible, not silent.
 * No microphone at all, or permission denied, stays the browser's real error.
 */
import { m } from '../paraglide/messages.js'
import {
  deviceOptions,
  forget,
  micConstraints,
  readRemembered,
  remember,
  type DeviceInfo,
  type DeviceStorage,
} from '../calls/devices'

/**
 * The chosen microphone's name, remembered beside the choice (`ee.calls.devices` holds only the
 * id, and ids rotate). Written by Audio devices when a microphone is chosen.
 */
export const MICROPHONE_LABEL_KEY = 'ee.voice.microphone-label'

export function rememberMicrophoneLabel(storage: DeviceStorage, label: string | null): void {
  if (label) storage.setItem(MICROPHONE_LABEL_KEY, label)
  else storage.setItem(MICROPHONE_LABEL_KEY, '')
}

export function readMicrophoneLabel(storage: DeviceStorage): string | null {
  const label = storage.getItem(MICROPHONE_LABEL_KEY)
  return label ? label : null
}

export type MicrophoneDeps = {
  getUserMedia: (constraints: MediaStreamConstraints) => Promise<MediaStream>
  /** Only read when the chosen microphone failed, to judge whether it still exists. */
  enumerateDevices: () => Promise<DeviceInfo[]>
  /** null: this browser has no storage, so nothing can have been chosen. */
  storage: DeviceStorage | null
}

export type OpenedMicrophone = {
  stream: MediaStream
  /** The chosen microphone was no longer listed: cleared, and the default records instead. */
  staleChoiceCleared: boolean
}

/** The chosen device could not be opened: the browser's own errors for a missing / unmatched device. */
const CHOSEN_GONE = new Set(['OverconstrainedError', 'NotFoundError'])

/** The note in English (host surface); the dictation bar shows {@link staleMicrophoneNote}. */
export const STALE_MICROPHONE_NOTE =
  "Your chosen microphone wasn't found, so the default microphone is recording. Choose another under Audio devices in the settings menu."

/** {@link STALE_MICROPHONE_NOTE} in the reader's language. */
export function staleMicrophoneNote(): string {
  return m.voice_stale_microphone_note()
}

export function chosenMicrophoneMessage(label: string | null): string {
  return label ? m.voice_chosen_microphone_unavailable({ label }) : m.voice_chosen_microphone_unchecked()
}

export class ChosenMicrophoneUnavailable extends Error {
  override name = 'ChosenMicrophoneUnavailable'
  constructor(
    /** The device's name as the browser lists it; null when the devices could not be listed. */
    readonly label: string | null,
    options?: ErrorOptions,
  ) {
    super(chosenMicrophoneMessage(label), options)
  }
}

/**
 * The stored choice failed with the browser's "not found" and the browser lists no microphone at
 * all: not a chosen-device problem — there is nothing (visible to this page) to record from.
 */
export class NoMicrophoneListed extends Error {
  override name = 'NoMicrophoneListed'
  constructor(options?: ErrorOptions) {
    super('The browser lists no microphone.', options)
  }
}

const errorName = (err: unknown) => (err !== null && typeof err === 'object' && 'name' in err ? String(err.name) : '')

const stop = (stream: MediaStream) => {
  for (const track of stream.getTracks()) track.stop()
}

/**
 * The stream from the chosen microphone. getUserMedia is called synchronously (before any
 * await), so callers that must stay inside the tap keep doing so.
 */
export async function openMicrophone(deps: MicrophoneDeps): Promise<OpenedMicrophone> {
  const remembered = deps.storage ? readRemembered(deps.storage) : {}
  const id = remembered.audioinput
  try {
    return { stream: await deps.getUserMedia(micConstraints(remembered)), staleChoiceCleared: false }
  } catch (err) {
    if (!id || !deps.storage || !CHOSEN_GONE.has(errorName(err))) throw err
    // No microphone at all / permission denied: that error, as it is.
    const defaultStream = await deps.getUserMedia({ audio: true })
    let listed: { id: string; label: string }[]
    try {
      listed = deviceOptions(await deps.enumerateDevices()).audioinput
    } catch (listErr) {
      stop(defaultStream)
      console.error('[voice] listing microphones to check the chosen one failed', listErr)
      throw new ChosenMicrophoneUnavailable(null, { cause: err })
    }
    const chosen = listed.find((d) => d.id === id)
    const label = readMicrophoneLabel(deps.storage)
    const renamed = !chosen && label ? listed.find((d) => d.label === label) : undefined
    if (renamed) {
      // The same microphone under a new id: remember the new id and record from exactly it.
      stop(defaultStream)
      console.warn('[voice] the chosen microphone has a new device id; the choice follows it by its name', { label })
      remember(deps.storage, 'audioinput', renamed.id)
      try {
        return { stream: await deps.getUserMedia({ audio: { deviceId: { exact: renamed.id } } }), staleChoiceCleared: false }
      } catch (renamedErr) {
        throw new ChosenMicrophoneUnavailable(renamed.label, { cause: renamedErr })
      }
    }
    if (listed.length === 0) {
      // The browser exposes no microphone at all: say that, not "the chosen one is unavailable".
      stop(defaultStream)
      throw new NoMicrophoneListed({ cause: err })
    }
    if (chosen) {
      // Still there (busy, or it rejects the request).
      stop(defaultStream)
      throw new ChosenMicrophoneUnavailable(chosen.label, { cause: err })
    }
    console.warn('[voice] the chosen microphone is no longer listed; cleared, recording from the default', err)
    forget(deps.storage, 'audioinput')
    rememberMicrophoneLabel(deps.storage, null)
    return { stream: defaultStream, staleChoiceCleared: true }
  }
}

/** The browser's storage, or null where there is none (SSR, a locked-down browser). */
export function browserDeviceStorage(): DeviceStorage | null {
  return typeof localStorage === 'undefined' ? null : localStorage
}

/** The real browser APIs, read at call time. */
export function browserMicrophoneDeps(): MicrophoneDeps {
  return {
    getUserMedia: (constraints) => navigator.mediaDevices.getUserMedia(constraints),
    enumerateDevices: () => navigator.mediaDevices.enumerateDevices(),
    storage: browserDeviceStorage(),
  }
}
