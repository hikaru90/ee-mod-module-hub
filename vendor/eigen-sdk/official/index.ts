/**
 * The official-module SDK (plan/phase-module-repos.md §2, R1–R5): the only thing an official module
 * imports from the core. Types and thin values; the core's module host injects every implementation
 * (src/lib/module-host/official-sdk.ts). A module in this repo imports it by relative path
 * (`../../contracts/sdk/official`), a module in its own repo from `vendor/eigen-sdk/official`.
 * The module build bundles these files into the module (they import only `zod`/`postgres` types and
 * each other), so they need no host-surface entry.
 *
 * Groups: module (definition + context), tools (descriptors, principals, errors), events, data, lifecycle,
 * people, llm, push, i18n, ports (+ published port types), dashboard (contributions), host binding.
 *
 * Browser-safe: module islands and Svelte components import values from here, so nothing reachable
 * from this file may import a Node builtin (`node:*`, official-sdk.spec walks the closure). Node-only
 * code is its own entry: `eigen-sdk/official/hub-signing` (sign/verify a hub request),
 * `eigen-sdk/official/blob-hash` (`sha256Hex`), `eigen-sdk/official/browser`.
 */
export * from './module'
export * from './tools'
export * from './events'
export * from './data'
export * from './lifecycle'
export * from './people'
export * from './llm'
export * from './push'
export * from './i18n'
export * from './ports'
export * from './dashboard'
export { bindOfficialHost, officialHost, OFFICIAL_HOST_FORMAT, type OfficialHost } from './host'
export * from './auth'
export * from './oauth'
export * from './public'
export * from './pages'
export * from './shell'
// Wave 3a (the makers' hub modules): route types, hub services, the trace / contribute wires, the OAuth relay.
export * from './routes'
export * from './hub'
export * from './trace-wire'
export * from './contribute-wire'
// signHubRequest / verifyHubRequest need node:crypto: their own entry, `eigen-sdk/official/hub-signing`.
export * from './oauth-relay'
export * from './published/contribute-hub/wire'

// wave 4a (appended): the company's server (ee, the control plane's domains) and port email.mail-domains.
// The hostname rule needs the npm package tldts, so it is its own entry: `eigen-sdk/official/hostname`.
export * from './hosting'
export * from './mail-domains'
// Appended (repos on the SDK): GitHub, legacy keys, the company, JSON model answers, the output
// language rule, Drive's source-writer port types.
export * from './github'
export * from './keys'
export * from './company'
export * from './llm-json'
export * from './output-language'
export * from './drive-source'
export * from './redact-for-log'
export * from './principals'
export * from './directory'
export * from './audit'
export * from './mail'
export * from './time'
// Wave 4a (traces): the box side of product signals, and decision kinds of a module.
export * from './box-traces'
export * from './decisions'
// Contribute on the SDK: the install's version, makers' hub, sealed keys, company and display names (ctx.install).
export * from './install'
// ── wave 5 groundwork (messages/calls on the SDK, appended) ────────────────────────────────────
// Presence (tracker + ctx.presence), chat images (ctx.chatImages), the brain intake
// (ctx.brainIntake), the access contract (ctx.access), team-question refusals; routes.ts, hub.ts,
// llm.ts and drive-source.ts grew in place (CSRF rule, ctx.http, ctx.embeds, backgroundOf,
// ctx.speech, Drive's upload limits).
export * from './presence'
export * from './chat-image'
export * from './brain-intake'
export * from './access'
export * from './questions'
// Calendar on the SDK: the per-person job queue (ctx.jobs).
export * from './jobs'
// ── co-workers on the SDK (appended): the core's agent runtime (ctx.agentRuntime) ──────────────
export * from './agent-runtime'
// Brand on the SDK (appended): a file's format from its magic bytes. The brand theme format and the
// headless browser are their own entries (`eigen-sdk/official/brand-theme` needs culori,
// `eigen-sdk/official/browser` loads node:fs).
export * from './file-signature'
// The headless browser's absence (message + error, pure); the probe itself is `eigen-sdk/official/browser`.
export * from './browser-errors'
// Website on the SDK (appended): nothing new here (hosting, GitHub App, judged decisions, the brain intake's report,
// founding, API keys and the audit trail are appended to their existing files).
// The domains module's published host-status rules and types (website reads them; plan/domains-one-claim.md).
export * from './published/domains/domains'
// ── drive step 2 (appended): the blob store (ctx.blobs) and the core's document readers (ctx.documents) ──
export * from './blobs'
// sha256Hex needs node:crypto: its own entry, `eigen-sdk/official/blob-hash`.
export * from './documents'
// Drive's published port types (`drive.files`; the `drive.side-files` types are drive-source.ts's, above).
export type { DriveActor, DriveErrorCode, DriveFilesPort, DriveGrantEntry, DriveItemSummary, DriveSourceRootView } from './published/drive/ports'
// ── drive step 3 (appended): UUIDs (the office model's annotate needs them; the core re-exports) ──
// The office model itself is the subpath eigen-sdk/official/office/..., never re-exported here.
export * from './random-uuid'
// ── CRM groundwork (appended): the interaction ledger (ctx.interactions; plan/phase-crm.md §3.1) ──
export * from './interactions'
// ── calls on the SDK (appended, coreApi 1.7.0): bell notices from a module (ctx.notifications) ──
export * from './notifications'
// ── CRM C5 (appended, coreApi 1.10.0): Email's audience, read-only (ctx.emailAudience; plan/phase-crm.md §6) ──
export * from './email-audience'
// ── support channels (appended, coreApi 1.11.0): whether the company's AI slots resolve (ctx.aiReadiness) ──
export * from './ai-readiness'
// ── module i18n on the server (appended, coreApi 1.12.0): the reader's language (readerLocale, toolLocale, …) ──
export * from './reader-locale'
// ── GoBD archive (appended, coreApi 1.15.0): put/get/find/link, no delete or update (ctx.archive) ──
export * from './archive'
