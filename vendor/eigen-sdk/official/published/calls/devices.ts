// Published by the calls module (plan/phase-module-repos.md R5): the core's voice (dictation, voice
// messages, the speaker) records from the same chosen devices. Imports nothing; byte copy in the SDK;
// the core's $lib/calls/devices re-exports it.
/**
 * Choosing the microphone, speaker and camera (Contribute round 4; shared
 * with voice since 2026-11). ONE choice per browser (localStorage
 * `ee.calls.devices` — the key calls first wrote, kept so existing choices
 * survive): calls switch to it, and dictation, voice messages and the voice
 * input button record from the chosen microphone while the assistant's
 * voice plays on the chosen speaker. Pure helpers: the list from
 * `enumerateDevices`, the remembered choice, which entry a picker shows as
 * selected, and the microphone constraint.
 */

export type DeviceKind = 'audioinput' | 'audiooutput' | 'videoinput'
export const DEVICE_KINDS: readonly DeviceKind[] = ['audioinput', 'audiooutput', 'videoinput']

/** What the picker needs of a MediaDeviceInfo. */
export type DeviceInfo = { kind: MediaDeviceKind; deviceId: string; label: string }
export type DeviceOption = { id: string; label: string }
export type DeviceLists = Record<DeviceKind, DeviceOption[]>
export type Remembered = Partial<Record<DeviceKind, string>>
export type DeviceStorage = { getItem(key: string): string | null; setItem(key: string, value: string): void }

export const DEVICES_KEY = 'ee.calls.devices'

const NOUN: Record<DeviceKind, string> = { audioinput: 'Microphone', audiooutput: 'Speaker', videoinput: 'Camera' }

export const emptyDeviceLists = (): DeviceLists => ({ audioinput: [], audiooutput: [], videoinput: [] })

/**
 * The devices by kind. Entries without an id are what the browser lists
 * before media permission is granted — nothing to choose yet, so left out.
 */
export function deviceOptions(infos: readonly DeviceInfo[]): DeviceLists {
  const out = emptyDeviceLists()
  for (const d of infos) {
    if (!(d.kind in out) || !d.deviceId) continue
    const list = out[d.kind as DeviceKind]
    if (list.some((o) => o.id === d.deviceId)) continue
    list.push({ id: d.deviceId, label: d.label || `${NOUN[d.kind as DeviceKind]} ${list.length + 1}` })
  }
  return out
}

/** The choices this browser remembers. A broken stored value is reported and ignored. */
export function readRemembered(storage: DeviceStorage): Remembered {
  const raw = storage.getItem(DEVICES_KEY)
  if (raw === null) return {}
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') throw new Error('not an object')
    const out: Remembered = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (!(DEVICE_KINDS as readonly string[]).includes(k) || typeof v !== 'string') throw new Error(`bad entry ${k}`)
      out[k as DeviceKind] = v
    }
    return out
  } catch (err) {
    console.error(`[devices] the remembered audio/video devices (${DEVICES_KEY}) are unreadable; choose them again`, err)
    return {}
  }
}

export function remember(storage: DeviceStorage, kind: DeviceKind, id: string): void {
  storage.setItem(DEVICES_KEY, JSON.stringify({ ...readRemembered(storage), [kind]: id }))
}

/** Back to the browser's default for this kind (the other choices stay). */
export function forget(storage: DeviceStorage, kind: DeviceKind): void {
  const rest = { ...readRemembered(storage) }
  delete rest[kind]
  storage.setItem(DEVICES_KEY, JSON.stringify(rest))
}

/**
 * What to ask getUserMedia for: exactly the chosen microphone, or — with no
 * choice made — the browser's default (the honest default, not a fallback).
 */
export function micConstraints(remembered: Remembered): MediaStreamConstraints {
  const id = remembered.audioinput
  return id ? { audio: { deviceId: { exact: id } } } : { audio: true }
}

/** The entry the picker shows: the device in use, else the browser default, else the first one. */
export function selectedDevice(list: readonly DeviceOption[], inUse: string | null): string | null {
  if (list.length === 0) return null
  if (inUse && list.some((o) => o.id === inUse)) return inUse
  return list.find((o) => o.id === 'default')?.id ?? list[0].id
}

export const deviceNoun = (kind: DeviceKind) => NOUN[kind]
