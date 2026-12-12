// Published by the calls module (plan/phase-module-repos.md R5): the embeds it gives other pages.
// Imports nothing; the SDK carries a byte copy in contracts/sdk/official/published/calls/ (published.spec).

/**
 * The call button of a DM or channel header (orchestrator decision 2026-12-11): Calls provides it as
 * an embed and Messages places it, so Messages never imports Calls. The live call it shows comes from
 * the core's client bridge `calls.live`; starting a call is Calls' own client.
 */
export const CALL_BUTTON_EMBED = 'calls.call-button'

/**
 * What the placing page passes: the conversation the button calls in.
 * Contract: `<ModuleEmbed embed={…} props={{ kind, contextId }} />` → the embed reads `data.kind` / `data.contextId` (joined into `data` once mounted; nothing renders before).
 */
export type CallButtonEmbedProps = { kind: 'dm' | 'channel'; contextId: string }
