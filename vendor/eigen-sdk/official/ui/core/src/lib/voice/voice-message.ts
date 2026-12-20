/**
 * Voice messages (ported from eigen).
 *
 * One tap records one clip: a single MediaRecorder with a 1 s timeslice, the chunks held in
 * memory only. Send stops the recorder and uploads the WHOLE clip once; the transcript comes
 * back as one piece of text, handed over together with the clip itself (a writer that keeps
 * the recording, like Messages, sends it with the text). The level meter is display only: it never decides what is
 * uploaded, and a flat meter (a suspended AudioContext) does not stop the recording.
 *
 * Before the upload the FINISHED clip is decoded and checked for speech-level sound
 * (`clip-speech.ts`, Layer 1 of "silence never becomes text"): a clip with none is not
 * uploaded. That check reads decoded samples, never the live meter.
 *
 * Phones (2026-12-07, "standby or a white screen"): the screen stays awake from the first second
 * until the transcript is there (Screen Wake Lock, taken again when the page is visible again);
 * whatever ends the recording early — the recorder, the track, a page that was frozen — keeps the
 * audio so far and offers it.
 *
 * The session is a plain state machine with injected browser APIs, so it runs without a
 * browser in unit tests. The writer turns its views into UI; nothing here knows about Svelte.
 */
import { readRemembered, type DeviceInfo, type DeviceStorage } from '../calls/devices'
import type { AgentReport } from '../errors/agent-report'
import { clipHasSpeechLevelSound, decodeClip, type DecodedClip } from './clip-speech'
import { browserDeviceStorage, ChosenMicrophoneUnavailable, NoMicrophoneListed, openMicrophone, readMicrophoneLabel } from './microphone'
import { TranscribeRequestError } from './transcribe-voice-clip'

/** VM-8: a clip is sent automatically at this length. */
export const VOICE_MESSAGE_MAX_MS = 5 * 60 * 1000
/** VM-2: how often the recorder hands over audio (chunks stay in memory). */
export const VOICE_TIMESLICE_MS = 1000
/** VM-2: recorder bitrate hint for transcription-only recorders; the server's upload limit is sized from it. */
export const VOICE_AUDIO_BITS_PER_SECOND = 32_000
/**
 * The voice message's bitrate hint: its recording is kept and played back in Messages (not
 * only transcribed), so it is recorded for listening — 48 kbps mono Opus is clear speech, and
 * AAC (Safari's audio/mp4) is still clean there. 5 minutes ≈ 1.8 MB, well under the upload limit.
 */
export const VOICE_MESSAGE_BITS_PER_SECOND = 48_000
/**
 * Bars kept for the scrolling waveform (≈ 12.8 s of history). More than a phone shows: the
 * bar clips the oldest on the left, so a wide desktop field fills and a narrow one just scrolls.
 */
export const WAVEFORM_BARS = 160
/** How often the "Transcribing… 0:12" counter is refreshed while the upload waits. */
export const TRANSCRIBING_TICK_MS = 250
/** How often the mic level is read for the waveform and the timer. */
export const WAVEFORM_INTERVAL_MS = 80

/** How long a stopped recorder may take to hand over its last audio before the clip is made without it. */
export const RECORDER_STOP_TIMEOUT_MS = 3000
/**
 * The speech check decodes this many timeslices (≈ 20 s) of a longer clip first: 5 minutes decoded
 * are ≥ 26 MB of samples, which a phone's browser may answer by killing the page. Speech in the
 * beginning settles it; only a silent beginning has the whole clip decoded.
 */
export const SPEECH_CHECK_HEAD_CHUNKS = 20

const errorChain = (err: unknown): string => {
  const parts: string[] = []
  let cur: unknown = err
  for (let i = 0; cur && i < 5; i++) {
    const e = cur as { name?: unknown; message?: unknown; cause?: unknown }
    parts.push(`${String(e.name ?? 'Error')}: ${String(e.message ?? cur)}`)
    cur = e.cause
  }
  return parts.join(' → ')
}

/**
 * The agent report for a microphone that would not open: the browser's error chain, the chosen
 * device (id + remembered name) and what the browser lists as audio inputs right now.
 */
export async function microphoneErrorReport(
  err: unknown,
  storage: DeviceStorage | null,
  enumerateDevices: () => Promise<DeviceInfo[]>,
): Promise<AgentReport> {
  let audioInputs: unknown
  try {
    const inputs = (await enumerateDevices()).filter((d) => d.kind === 'audioinput')
    audioInputs = { count: inputs.length, labels: inputs.map((d) => d.label) }
  } catch (listErr) {
    audioInputs = { listFailed: errorChain(listErr) }
  }
  const errName = err !== null && typeof err === 'object' && 'name' in err ? String(err.name) : 'unknown'
  return {
    attempted: 'Opening the microphone to record a voice message',
    code: errName,
    cause: errorChain(err),
    details: {
      chosenDeviceId: storage ? (readRemembered(storage).audioinput ?? null) : null,
      chosenLabel: storage ? readMicrophoneLabel(storage) : null,
      audioInputs,
    },
    nextSteps: [
      'Compare the chosen device id/label with the listed audio inputs (src/lib/voice/microphone.ts openMicrophone).',
      'Empty labels mean the browser has not granted microphone access to this page yet.',
    ],
  }
}

/** VM-2: MIME types in order of preference; none supported means the recorder's own default. */
const PREFERRED_MIME_TYPES = ['audio/webm;codecs=opus', 'audio/mp4'] as const

export type VoiceFailureReason =
  /** The user (or the browser) denied microphone access. */
  | 'permission'
  /** No usable microphone. */
  | 'microphone'
  /** The browser found no microphone (NotFoundError), or lists none. */
  | 'no-microphone'
  /** The chosen microphone is still listed but would not open (`detail`: its name). */
  | 'chosen-microphone'
  /** The recorder failed, or produced no audio. */
  | 'recorder'
  /** The browser ended the recording by itself (a call, an unplugged mic). */
  | 'interrupted'
  /** The clip held no speech-level sound (never uploaded) or was transcribed to nothing. */
  | 'empty'
  /** The transcribe request failed. */
  | 'request'

export type VoiceFailure = {
  reason: VoiceFailureReason
  /** The server's message for a failed request. */
  detail?: string
  /** The HTTP status of a failed request; absent when the network itself failed. */
  status?: number
  /** The clip is still in memory: Retry uploads it again. */
  retryable: boolean
  /**
   * The agent report ("Copy agent instructions"): the server's for a failed request, when it sent
   * one; built here for a microphone that would not open.
   */
  agent?: AgentReport | null
}

/** A finished clip as the recorder made it (never transcoded), and how long it is. */
export type VoiceRecording = {
  clip: Blob
  /** Measured while recording: a recorder's WebM carries no length of its own. */
  durationMs: number
}

export type VoiceMessagePhase = 'idle' | 'starting' | 'recording' | 'transcribing' | 'failed'

export type VoiceMessageView = {
  phase: VoiceMessagePhase
  /** Length of the clip so far (frozen once it is sent). */
  elapsedMs: number
  /** The last {@link WAVEFORM_BARS} mic levels (0–1), oldest first. */
  levels: readonly number[]
  /** How long the upload has been waiting for its transcript (0 outside `transcribing`). */
  transcribingElapsedMs: number
  /** Set only in the `failed` phase. */
  failure: VoiceFailure | null
  /** This recording uses the default microphone because the chosen one was gone (and was cleared). */
  staleMicrophoneCleared: boolean
}

/** What the session needs of a WakeLockSentinel. */
export type ScreenWakeLock = { readonly released: boolean; release: () => Promise<void> }

/** The browser APIs the session uses; the defaults read the real globals at call time. */
export type VoiceMessageDeps = {
  getUserMedia: (constraints: MediaStreamConstraints) => Promise<MediaStream>
  createRecorder: (stream: MediaStream, options: MediaRecorderOptions) => MediaRecorder
  isTypeSupported: (mimeType: string) => boolean
  /** `null` where there is no AudioContext: the waveform stays flat, the recording works. */
  createAudioContext: () => AudioContext | null
  /** Decodes the finished clip to samples; rejects when the codec cannot be decoded. */
  decodeClip: (clip: Blob) => Promise<DecodedClip>
  now: () => number
  /** Where this browser remembers its chosen devices (`null`: none can be chosen). */
  deviceStorage: DeviceStorage | null
  /** Lists the devices (to judge a chosen microphone that failed: gone, or there but not opening). */
  enumerateDevices: () => Promise<DeviceInfo[]>
  /** Keeps the screen on; `null` where the browser has no Screen Wake Lock. */
  requestWakeLock: () => Promise<ScreenWakeLock | null>
  /** Calls back when the page is hidden or visible again; returns the unsubscribe. */
  watchVisibility: (onchange: (visible: boolean) => void) => () => void
}

export type VoiceMessageOptions = {
  /** Uploads the whole clip once and returns its transcript (`''` = no speech). */
  transcribe: (clip: Blob, signal: AbortSignal) => Promise<string>
  /** Every change of the view: the writer renders from this. */
  onchange?: (view: VoiceMessageView) => void
  /** The microphone is open and recording. */
  onstart?: () => void
  /** The microphone was released (sent, discarded or failed); once per recording. */
  onstop?: () => void
  /** Once per successful clip, after the session is idle again: the transcript and the recording it came from. */
  ontranscript?: (text: string, recording: VoiceRecording) => void
  /** Each time a message fails. */
  onerror?: (failure: VoiceFailure) => void
  deps?: Partial<VoiceMessageDeps>
}

export type VoiceMessageSession = {
  view(): VoiceMessageView
  /** Tap on the mic. Its synchronous part must run inside the tap (the AudioContext is made there). */
  start(): Promise<void>
  /** Stop recording and upload the clip; on success `ontranscript` follows. */
  send(): Promise<void>
  /** Drop the clip wherever it is (recording, uploading, failed). Nothing is uploaded. */
  discard(): void
  /** Upload the kept clip again after a failure. */
  retry(): Promise<void>
  /** The writer went away: discard without a word. */
  destroy(): void
}

function browserDeps(): VoiceMessageDeps {
  return {
    getUserMedia: (constraints) => navigator.mediaDevices.getUserMedia(constraints),
    createRecorder: (stream, options) => new MediaRecorder(stream, options),
    isTypeSupported: (mimeType) => MediaRecorder.isTypeSupported(mimeType),
    createAudioContext: () => (typeof AudioContext === 'undefined' ? null : new AudioContext()),
    decodeClip,
    now: () => performance.now(),
    deviceStorage: browserDeviceStorage(),
    enumerateDevices: () => navigator.mediaDevices.enumerateDevices(),
    requestWakeLock: async () =>
      typeof navigator !== 'undefined' && 'wakeLock' in navigator
        ? navigator.wakeLock.request('screen')
        : null,
    watchVisibility: (onchange) => {
      if (typeof document === 'undefined') return () => {}
      const listener = () => onchange(document.visibilityState === 'visible')
      document.addEventListener('visibilitychange', listener)
      return () => document.removeEventListener('visibilitychange', listener)
    },
  }
}

/** Whether this browser can record at all (the mic button is disabled where it cannot). */
export function isVoiceRecordingSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== 'undefined'
  )
}

/** RMS of 8-bit time-domain samples, scaled to 0–1 (a speaking voice sits around 0.2–0.8). */
export function micLevelFromSamples(samples: Uint8Array): number {
  let sumSq = 0
  for (const sample of samples) {
    const normalized = (sample - 128) / 128
    sumSq += normalized * normalized
  }
  return Math.min(1, Math.sqrt(sumSq / samples.length) * 4)
}

/** `m:ss`, floored to whole seconds. */
export function formatVoiceTimer(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

const SILENT_LEVELS: readonly number[] = Object.freeze(Array<number>(WAVEFORM_BARS).fill(0))

export const IDLE_VOICE_VIEW: VoiceMessageView = {
  phase: 'idle',
  elapsedMs: 0,
  levels: SILENT_LEVELS,
  transcribingElapsedMs: 0,
  failure: null,
  staleMicrophoneCleared: false,
}

const MIC_DENIED = new Set(['NotAllowedError', 'SecurityError', 'PermissionDeniedError'])

export function createVoiceMessageSession(options: VoiceMessageOptions): VoiceMessageSession {
  const deps: VoiceMessageDeps = { ...browserDeps(), ...options.deps }

  let view: VoiceMessageView = IDLE_VOICE_VIEW
  /** Bumped whenever a message ends, so a late answer for an older one is dropped. */
  let epoch = 0
  let silent = false

  let stream: MediaStream | null = null
  let recorder: MediaRecorder | null = null
  let chunks: Blob[] = []
  /** The assembled clip, kept in memory until it is transcribed or discarded. */
  let clip: Blob | null = null
  /** The clip's beginning, for the speech check of a long clip; null for a short one. */
  let clipHead: Blob | null = null
  /** How long the assembled clip is (from start to the recorder's stop). */
  let clipMs = 0
  /** The clip passed the audio check (or could not be decoded); a Retry does not check it again. */
  let clipChecked = false
  let micOpen = false
  let startedAt = 0
  /** Time the OS had the recorder paused: not part of the clip. */
  let pausedMs = 0
  let pausedAt: number | null = null
  let levels: number[] = [...SILENT_LEVELS]
  let upload: AbortController | null = null

  let audioContext: AudioContext | null = null
  let analyser: AnalyserNode | null = null
  let samples: Uint8Array<ArrayBuffer> | null = null
  let tickTimer: ReturnType<typeof setInterval> | null = null
  let capTimer: ReturnType<typeof setTimeout> | null = null
  let waitTimer: ReturnType<typeof setInterval> | null = null

  let wantsAwake = false
  let wakeLock: ScreenWakeLock | null = null
  let wakeLockPending = false
  let unwatchVisibility: (() => void) | null = null

  function emit(next: Partial<VoiceMessageView>): void {
    view = { ...view, ...next }
    if (!silent) options.onchange?.(view)
  }

  function goIdle(): void {
    stopWaitTimer()
    letSleep()
    levels = [...SILENT_LEVELS]
    view = IDLE_VOICE_VIEW
    if (!silent) options.onchange?.(view)
  }

  /* ————— the screen, the page in the background ————— */

  function releaseWakeLock(lock: ScreenWakeLock): void {
    void lock.release().catch((err) => console.warn('screen wake lock not released', err))
  }

  async function takeWakeLock(): Promise<void> {
    if (wakeLockPending || (wakeLock && !wakeLock.released)) return
    wakeLockPending = true
    try {
      const lock = await deps.requestWakeLock()
      if (lock && !wantsAwake) releaseWakeLock(lock)
      else wakeLock = lock
    } catch (err) {
      // refused (battery saver, page hidden): the recording goes on, the phone may sleep
      console.warn('screen wake lock refused', err)
    } finally {
      wakeLockPending = false
    }
  }

  /** From the first second of a recording until it is transcribed, dropped or failed. */
  function stayAwake(): void {
    wantsAwake = true
    unwatchVisibility ??= deps.watchVisibility(onVisibility)
    void takeWakeLock()
  }

  function letSleep(): void {
    wantsAwake = false
    unwatchVisibility?.()
    unwatchVisibility = null
    if (wakeLock && !wakeLock.released) releaseWakeLock(wakeLock)
    wakeLock = null
  }

  function onVisibility(visible: boolean): void {
    if (visible) void takeWakeLock()
    const current = recorder
    if (!current || view.phase !== 'recording') return
    if (!visible) {
      // the page may be frozen from here on: have the audio so far
      if (current.state === 'recording') current.requestData()
      return
    }
    if (current.state === 'inactive' || stream?.getTracks().some((t) => t.readyState === 'ended')) {
      void endEarly(current, 'interrupted')
      return
    }
    resumeRecorder(current)
    // iOS interrupts the meter's context in the background (display only)
    void audioContext?.resume().catch(() => {})
  }

  function resumeRecorder(current: MediaRecorder): void {
    if (current.state === 'paused') current.resume()
  }

  /** How much was recorded: without pauses, and never over the cap (a frozen page's clock runs on). */
  function recordedMs(): number {
    const paused = pausedMs + (pausedAt === null ? 0 : deps.now() - pausedAt)
    return Math.min(VOICE_MESSAGE_MAX_MS, deps.now() - startedAt - paused)
  }

  function armCap(): void {
    capTimer = setTimeout(
      () => {
        if (recordedMs() >= VOICE_MESSAGE_MAX_MS) void send()
        else armCap()
      },
      Math.max(TRANSCRIBING_TICK_MS, VOICE_MESSAGE_MAX_MS - recordedMs()),
    )
  }

  /* ————— the microphone, the meter, the timers ————— */

  function stopTimers(): void {
    if (tickTimer !== null) clearInterval(tickTimer)
    if (capTimer !== null) clearTimeout(capTimer)
    tickTimer = null
    capTimer = null
  }

  function stopWaitTimer(): void {
    if (waitTimer !== null) clearInterval(waitTimer)
    waitTimer = null
  }

  function closeAudioContext(): void {
    analyser = null
    samples = null
    if (audioContext) {
      void audioContext.close().catch(() => {
        // display-only meter: nothing waits on it
      })
      audioContext = null
    }
  }

  /** The tap handler's synchronous half: iOS only lets an AudioContext start inside the gesture. */
  function openAudioContext(): void {
    try {
      const context = deps.createAudioContext()
      if (!context) return
      audioContext = context
      // a context that stays suspended only means a flat waveform; the recording does not depend on it
      void context.resume().catch(() => {})
    } catch (err) {
      audioContext = null
      console.warn('voice waveform unavailable', err)
    }
  }

  function attachMeter(mediaStream: MediaStream): void {
    if (!audioContext) return
    try {
      const source = audioContext.createMediaStreamSource(mediaStream)
      const node = audioContext.createAnalyser()
      node.fftSize = 1024
      node.smoothingTimeConstant = 0.8
      source.connect(node)
      analyser = node
      samples = new Uint8Array(node.fftSize)
    } catch (err) {
      analyser = null
      samples = null
      console.warn('voice waveform unavailable', err)
    }
  }

  function readLevel(): number {
    if (!analyser || !samples) return 0
    analyser.getByteTimeDomainData(samples)
    return micLevelFromSamples(samples)
  }

  function tick(): void {
    levels = [...levels.slice(1), readLevel()]
    emit({ elapsedMs: recordedMs(), levels })
  }

  /** Releases the microphone; `onstop` fires once for every recording that began. */
  function releaseMicrophone(): void {
    if (stream) {
      for (const track of stream.getTracks()) {
        track.onended = null
        track.onunmute = null
        track.stop()
      }
      stream = null
    }
    if (micOpen) {
      micOpen = false
      if (!silent) options.onstop?.()
    }
  }

  function detachRecorder(): MediaRecorder | null {
    const current = recorder
    recorder = null
    if (current) {
      current.ondataavailable = null
      current.onerror = null
      current.onstop = null
      current.onpause = null
      current.onresume = null
    }
    return current
  }

  /** Stops a detached recorder and waits for its last audio — not forever: a frozen one never answers. */
  async function stopRecorder(current: MediaRecorder): Promise<void> {
    if (current.state === 'inactive') return
    const into = chunks
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        console.warn('the recorder did not stop in time; using the audio it handed over')
        resolve()
      }, RECORDER_STOP_TIMEOUT_MS)
      const done = () => {
        clearTimeout(timer)
        resolve()
      }
      current.ondataavailable = (event) => {
        if (event.data.size > 0) into.push(event.data)
      }
      current.onstop = done
      try {
        current.stop()
      } catch (err) {
        console.warn('the recorder could not be stopped', err)
        done()
      }
    })
    current.ondataavailable = null
    current.onstop = null
  }

  /** The recording ended without Send: keep what there is and offer it. */
  async function endEarly(
    current: MediaRecorder,
    reason: 'recorder' | 'interrupted',
  ): Promise<void> {
    if (recorder !== current || view.phase !== 'recording') return
    const mine = epoch
    const endedMs = recordedMs()
    stopTimers()
    detachRecorder()
    if (current.state !== 'inactive') await stopRecorder(current)
    // sent or discarded while the recorder was stopping
    if (mine !== epoch || view.phase !== 'recording') return
    keepClip(current, endedMs)
    fail({ reason, retryable: clip !== null })
  }

  /** Everything a recording holds, dropped: recorder, meter, timers, mic. */
  function teardownCapture(): void {
    stopTimers()
    const current = detachRecorder()
    if (current && current.state !== 'inactive') {
      try {
        current.stop()
      } catch {
        // already inactive
      }
    }
    closeAudioContext()
    releaseMicrophone()
  }

  /* ————— the clip ————— */

  function keepClip(from: MediaRecorder | null, lengthMs: number): void {
    const head = chunks.length > SPEECH_CHECK_HEAD_CHUNKS ? chunks.slice(0, SPEECH_CHECK_HEAD_CHUNKS) : null
    clip = assembleClip(from)
    clipHead = clip && head ? new Blob(head, { type: clip.type }) : null
    clipMs = Math.round(lengthMs)
    clipChecked = false
  }

  function assembleClip(from: MediaRecorder | null): Blob | null {
    const parts = chunks
    chunks = []
    if (parts.length === 0) return null
    const type = from?.mimeType || parts[0]?.type
    if (!type) return null
    return new Blob(parts, { type })
  }

  function fail(failure: VoiceFailure): void {
    stopTimers()
    stopWaitTimer()
    closeAudioContext()
    releaseMicrophone()
    letSleep()
    emit({ phase: 'failed', failure })
    if (!silent) options.onerror?.(failure)
  }

  /**
   * Layer 1: whether the finished clip holds speech-level sound. A clip the browser cannot
   * decode (unsupported codec) cannot be judged, so it counts as sound: it is uploaded and a
   * warning is logged — Layer 2 on the server still judges what comes back.
   */
  async function clipHasSound(blob: Blob, head: Blob | null): Promise<boolean> {
    if (head) {
      try {
        if (clipHasSpeechLevelSound(await deps.decodeClip(head))) return true
      } catch (err) {
        console.warn('the beginning of the voice clip could not be decoded; decoding all of it', err)
      }
    }
    try {
      return clipHasSpeechLevelSound(await deps.decodeClip(blob))
    } catch (err) {
      console.warn(
        'voice clip could not be decoded for the audio check; uploading it unchecked',
        err,
      )
      return true
    }
  }

  /** The audio check (once per clip), then the upload. */
  async function checkAndUploadClip(forEpoch: number): Promise<void> {
    if (!clip) return
    if (!clipChecked) {
      emit({ phase: 'transcribing', transcribingElapsedMs: 0, failure: null })
      const sound = await clipHasSound(clip, clipHead)
      if (forEpoch !== epoch) return
      if (!sound) {
        // nothing to say: the clip is dropped, so there is nothing to retry
        clip = null
        clipHead = null
        fail({ reason: 'empty', retryable: false })
        return
      }
      clipChecked = true
    }
    await uploadClip(forEpoch)
  }

  async function uploadClip(forEpoch: number): Promise<void> {
    if (!clip) return
    const controller = new AbortController()
    upload = controller
    // the wait is shown live, ticked by the session's own timer (the server may retry 3 × 60 s)
    const waitStart = deps.now()
    stopWaitTimer()
    waitTimer = setInterval(
      () => emit({ transcribingElapsedMs: deps.now() - waitStart }),
      TRANSCRIBING_TICK_MS,
    )
    emit({ phase: 'transcribing', transcribingElapsedMs: 0, failure: null })
    let transcript: string
    try {
      transcript = await options.transcribe(clip, controller.signal)
    } catch (err) {
      if (forEpoch !== epoch) return
      upload = null
      const status =
        err !== null && typeof err === 'object' && 'status' in err && typeof err.status === 'number'
          ? err.status
          : undefined
      fail({
        reason: 'request',
        ...(status === undefined ? {} : { status }),
        detail: err instanceof Error ? err.message : String(err),
        retryable: true,
        agent: err instanceof TranscribeRequestError ? err.agent : null,
      })
      return
    }
    if (forEpoch !== epoch) return
    upload = null
    stopWaitTimer()
    const text = transcript.trim()
    if (!text) {
      fail({ reason: 'empty', retryable: true })
      return
    }
    const recording: VoiceRecording = { clip, durationMs: clipMs }
    clip = null
    clipHead = null
    epoch += 1
    goIdle()
    if (!silent) options.ontranscript?.(text, recording)
  }

  /* ————— the public actions ————— */

  async function start(): Promise<void> {
    if (view.phase !== 'idle') return
    const mine = ++epoch
    // VM-3: made and resumed here, synchronously in the tap — before the first await
    openAudioContext()
    emit({ phase: 'starting', elapsedMs: 0, levels: [...SILENT_LEVELS], failure: null, staleMicrophoneCleared: false })

    let mediaStream: MediaStream
    try {
      const opened = await openMicrophone({
        getUserMedia: deps.getUserMedia,
        enumerateDevices: deps.enumerateDevices,
        storage: deps.deviceStorage,
      })
      mediaStream = opened.stream
      if (opened.staleChoiceCleared) emit({ staleMicrophoneCleared: true })
    } catch (err) {
      if (mine !== epoch) return
      const name = err !== null && typeof err === 'object' && 'name' in err ? String(err.name) : ''
      const failure: VoiceFailure =
        err instanceof ChosenMicrophoneUnavailable
          ? { reason: 'chosen-microphone', ...(err.label ? { detail: err.label } : {}), retryable: false }
          : err instanceof NoMicrophoneListed || name === 'NotFoundError'
            ? { reason: 'no-microphone', retryable: false }
            : { reason: MIC_DENIED.has(name) ? 'permission' : 'microphone', retryable: false }
      const agent = await microphoneErrorReport(err, deps.deviceStorage, deps.enumerateDevices)
      if (mine !== epoch) return
      console.error('[voice] the microphone would not open', agent)
      fail({ ...failure, agent })
      return
    }
    if (mine !== epoch) {
      // discarded while the permission prompt was open
      for (const track of mediaStream.getTracks()) track.stop()
      return
    }

    stream = mediaStream
    attachMeter(mediaStream)
    const mimeType = PREFERRED_MIME_TYPES.find((type) => deps.isTypeSupported(type))
    let current: MediaRecorder
    try {
      current = deps.createRecorder(mediaStream, {
        audioBitsPerSecond: VOICE_MESSAGE_BITS_PER_SECOND,
        ...(mimeType ? { mimeType } : {}),
      })
    } catch (err) {
      console.error('voice recorder could not start', err)
      fail({ reason: 'recorder', retryable: false })
      return
    }
    recorder = current
    const into: Blob[] = []
    chunks = into
    clip = null
    clipHead = null
    clipChecked = false
    current.ondataavailable = (event) => {
      if (event.data.size > 0) into.push(event.data)
    }
    current.onerror = () => void endEarly(current, 'recorder')
    // not ours (send and discard detach this first): the browser ended the recording
    current.onstop = () => void endEarly(current, 'interrupted')
    current.onpause = () => {
      pausedAt ??= deps.now()
    }
    current.onresume = () => {
      if (pausedAt !== null) pausedMs += deps.now() - pausedAt
      pausedAt = null
    }
    for (const track of mediaStream.getTracks()) {
      track.onended = () => void endEarly(current, 'interrupted')
      track.onunmute = () => resumeRecorder(current)
    }
    try {
      current.start(VOICE_TIMESLICE_MS)
    } catch (err) {
      console.error('voice recorder could not start', err)
      detachRecorder()
      fail({ reason: 'recorder', retryable: false })
      return
    }
    micOpen = true
    startedAt = deps.now()
    pausedMs = 0
    pausedAt = null
    tickTimer = setInterval(tick, WAVEFORM_INTERVAL_MS)
    armCap()
    stayAwake()
    emit({ phase: 'recording', elapsedMs: 0 })
    options.onstart?.()
  }

  async function send(): Promise<void> {
    if (view.phase !== 'recording') return
    const mine = epoch
    stopTimers()
    // the waveform and the timer freeze where the clip ended
    const endedMs = recordedMs()
    emit({ phase: 'transcribing', elapsedMs: endedMs })
    closeAudioContext()
    const current = detachRecorder()
    if (current) await stopRecorder(current)
    if (mine !== epoch) return
    releaseMicrophone()
    keepClip(current, endedMs)
    if (!clip) {
      fail({ reason: 'recorder', retryable: false })
      return
    }
    await checkAndUploadClip(mine)
  }

  async function retry(): Promise<void> {
    if (view.phase !== 'failed' || !view.failure?.retryable || !clip) return
    stayAwake()
    await checkAndUploadClip(epoch)
  }

  function discard(): void {
    if (view.phase === 'idle') return
    epoch += 1
    upload?.abort()
    upload = null
    teardownCapture()
    chunks = []
    clip = null
    clipHead = null
    clipChecked = false
    goIdle()
  }

  function destroy(): void {
    silent = true
    discard()
  }

  return { view: () => view, start, send, discard, retry, destroy }
}
