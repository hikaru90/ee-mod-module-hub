// Published by the calls module (plan/phase-module-repos.md R5): who waits in a scheduled meeting,
// read by the core's incoming-call toast and by Calls' own push. No import statement: it names the
// wire types of its sibling ./wire (published alongside, byte-copied with it into the SDK); the
// core's $lib/calls/waiting re-exports it.
type CallDto = import('./wire').CallDto

/**
 * Wish round 12-10: a scheduled meeting I am invited to has people (or guests) in it and I am not —
 * I never joined and did not decline. The browser's side of modules/calls/state.ts waitingFor
 * (the push to my devices); ringing calls have their own toast.
 */
export function waitingForMe(call: CallDto, me: string): boolean {
  if (call.scheduledEnd === null || (call.state !== 'scheduled' && call.state !== 'active')) return false
  const mine = call.participants.find((p) => p.userId === me)
  if (!mine || mine.joinedAt !== null || mine.response === 'declined') return false
  return call.participants.some((p) => p.inRoom && p.userId !== me)
}

/** Who is in the room (guests included): two names and how many more. */
export function inTheRoom(call: CallDto, me: string): string {
  const names = call.participants.filter((p) => p.inRoom && p.userId !== me).map((p) => p.name)
  return names.length > 2 ? `${names.slice(0, 2).join(', ')} (+${names.length - 2})` : names.join(', ')
}
