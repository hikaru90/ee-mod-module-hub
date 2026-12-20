/**
 * The agenda editor's rows (wish round 12-10), pure: shared by Calls' New call dialog and agenda
 * overlay and Calendar's event dialog ("Video call in our workspace"), which all bind the agenda
 * field (agenda-field.svelte) and send agendaInput. Reached through the SDK UI kit.
 */

/** One agenda point as the server takes it (calls.schedule / calls.agenda_set): an id keeps its time and tick. */
export type AgendaPointInput = { id?: string; title: string; plannedMinutes: number | null }

/** One row of the agenda editor: the minutes as typed. */
export type AgendaRow = { key: string; id?: string; title: string; minutes: string }

let rowKey = 0
export const newRow = (): AgendaRow => ({ key: `new-${++rowKey}`, title: '', minutes: '' })

/** A saved agenda's points as editor rows. */
export const rowsOf = (agenda: readonly { id: string; title: string; plannedMinutes: number | null }[]): AgendaRow[] =>
  agenda.map((p) => ({ key: p.id, id: p.id, title: p.title, minutes: p.plannedMinutes === null ? '' : String(p.plannedMinutes) }))

/** The rows as the server takes them: empty titles left out; minutes a whole number ≥ 1, else no plan. */
export function agendaInput(rows: readonly AgendaRow[]): AgendaPointInput[] {
  return rows
    .filter((r) => r.title.trim() !== '')
    .map((r) => {
      const n = Number(r.minutes.trim())
      const planned = r.minutes.trim() !== '' && Number.isInteger(n) && n >= 1 ? n : null
      return { ...(r.id ? { id: r.id } : {}), title: r.title.trim(), plannedMinutes: planned }
    })
}

/** Move a row up (-1) or down (+1); out of range: unchanged. */
export function moveRow(rows: readonly AgendaRow[], index: number, by: -1 | 1): AgendaRow[] {
  const to = index + by
  if (index < 0 || index >= rows.length || to < 0 || to >= rows.length) return [...rows]
  const out = [...rows]
  ;[out[index], out[to]] = [out[to]!, out[index]!]
  return out
}
