/**
 * Opening a co-worker's profile panel from anywhere in the app, an island included (Messages opens it
 * from a co-worker's name). The panel is co-workers' embed `coworkers.profile-panel`; the nucleus
 * layout, on this event, names the co-worker in the address (`?coworker=<id>`) and places the embed.
 * With co-workers off there is no panel. A plain DOM event on the window, browser only.
 */
export const COWORKER_PROFILE_EVENT = 'ee:coworker-profile'

export type CoworkerProfileRequest = { coworkerId: string }

export function openCoworkerProfile(coworkerId: string, win: Pick<Window, 'dispatchEvent'> = window): void {
  win.dispatchEvent(new CustomEvent<CoworkerProfileRequest>(COWORKER_PROFILE_EVENT, { detail: { coworkerId } }))
}
