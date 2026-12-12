import { m } from '../paraglide/messages.js'

/** A weekly rhythm in words, kit-safe (no server types); reminder-format.ts re-exports it. */

export const WEEKDAY_LABELS = {
  get MO() {
    return m.reminders_weekday_mo()
  },
  get TU() {
    return m.reminders_weekday_tu()
  },
  get WE() {
    return m.reminders_weekday_we()
  },
  get TH() {
    return m.reminders_weekday_th()
  },
  get FR() {
    return m.reminders_weekday_fr()
  },
  get SA() {
    return m.reminders_weekday_sa()
  },
  get SU() {
    return m.reminders_weekday_su()
  },
}

export type RhythmWeekday = keyof typeof WEEKDAY_LABELS

/** "Mon, Thu · 09:00 · Europe/Berlin". */
export function rhythmLine(r: { weekdays: readonly RhythmWeekday[]; time: string; timeZone: string }): string {
  const days =
    r.weekdays.length === 7
      ? m.reminders_every_day()
      : r.weekdays.join() === 'MO,TU,WE,TH,FR'
        ? m.reminders_weekdays()
        : r.weekdays.map((d) => WEEKDAY_LABELS[d]).join(', ')
  return `${days} · ${r.time} · ${r.timeZone}`
}
