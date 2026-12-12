/**
 * Browser doubles for a module's component specs (contacts on the SDK): the microphone and its
 * recorder, so a spec can drive `<VoiceDictation>` from the UI kit without a real device. Test code
 * only — never imported by a page. Re-exports the core's own doubles, as the kit re-exports its
 * components (README.md).
 */
export { FakeMediaRecorder, installVoiceDoubles } from './core/src/lib/test/voice-doubles'
// Appended (wave 5 groundwork): the company presence keeper with a fixed directory, and a person
// on an item (`companyWith`, `onItem`), for specs of views that show presence.
export { companyWith, onItem, type DirectoryEntry } from './core/src/lib/test/company-presence-double'
// ── calls on the SDK (appended): the call presence a spec renders a calls component inside.
export { callPresenceContext } from './core/src/lib/calls/call-presence.svelte'
// ── drive step 4 (appended): the shell's side-swipe gesture (app-shell.svelte), for specs of views
// that must leave the shell a swipe they cannot scroll themselves.
export { sideSwipe } from './core/src/lib/gestures/side-swipe-action'
