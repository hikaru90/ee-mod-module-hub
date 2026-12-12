// Published by the calls module (plan/phase-module-repos.md R5): how a call line reads in a DM or
// channel. Messages shows call lines but never imports Calls (Calls requires Messages): it reads this.
// Imports nothing; the SDK carries a byte copy in contracts/sdk/official/published/calls/
// (published.spec). The core's $lib/calls/format re-exports it (one source).

/** How a call line in a DM/channel reads (structured data from Messages, never parsed text). */
export type CallLine = { callId: string; outcome: 'ended' | 'missed' | 'declined'; durationSeconds: number | null }

/** "4 min", "1 h 5 min" — a call shorter than a minute still reads "1 min". */
export function durationLabel(seconds: number): string {
  const minutes = Math.max(1, Math.round(seconds / 60))
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h} h` : `${h} h ${m} min`
}

export function callLineLabel(line: CallLine): string {
  if (line.outcome === 'ended') return `Call, ${durationLabel(line.durationSeconds ?? 0)}`
  return line.outcome === 'missed' ? 'Missed call' : 'Declined call'
}
