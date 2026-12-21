/**
 * The official-module UI kit (plan/phase-module-repos.md R1, wave 3b; README.md here): every core
 * component, helper and island shim a module page uses, from one SDK entry, so a module's `.svelte`
 * and route files import the SDK, never `$lib/*` or `$app/*`.
 *
 * Mechanism: these are re-exports of the core's own sources. The module build resolves `$lib/...`
 * for any importer (scripts/module-build/build.mjs `libResolver`), so what a module reaches through
 * the kit is built exactly as before, when it imported the core path itself:
 *  - `$lib/components/**` and `.svelte` files are BUNDLED and compiled with the module's own Svelte
 *    runtime (rules.mjs `isHostSpecifier`), in the server render and in the island;
 *  - `$app/*` / `$env/dynamic/public` map to the island shims (rules.mjs CLIENT_SHIMS, SERVER_SHIMS);
 *  - other `$lib/*` (title, the locale) are host-surface reads on the server and bundled in the island.
 * The host-surface generator follows the module's relative imports into this folder, so a core file
 * reached only through the kit still lands in contracts/host-surface.lock.json.
 *
 * Not in the barrel `../index.ts`: that one is server code with no Svelte in it. Import this as
 * `.../contracts/sdk/official/ui` from `.svelte` files; route server files take their types from
 * `./types`. Adding a component = one re-export line here (and the README table).
 */
export {
  Button,
  buttonVariants,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from './core/src/lib/components/ui/button'
export { default as ErrorNotice } from './core/src/lib/components/error-notice.svelte'
export { docTitle } from './core/src/lib/shell/title'
/** The UI language of the page (the core's paraglide locale): pass it to the module's own `messages.t`. */
export { getLocale as uiLocale } from './core/src/lib/paraglide/runtime'
/** Island shims of SvelteKit's `$app/*`, the names the shims support (scripts/module-build/README.md). */
export { enhance } from '$app/forms'
export { page } from '$app/state'
export type * from './types'

// wave 4a (appended): what Settings › Domains uses. The buy / connect / progress panels are core UI
// because the welcome wizard (core onboarding) shows them too; they post to the core's /api/domains.
export { invalidateAll } from '$app/navigation'
export { default as StatusPill } from './core/src/lib/components/page/status-pill.svelte'
export { default as CopyButton } from './core/src/lib/components/email/copy-button.svelte'
export { default as DomainBuy } from './core/src/lib/components/domains/domain-buy.svelte'
export { default as DomainConnect } from './core/src/lib/components/domains/domain-connect.svelte'
export { default as DomainProgress } from './core/src/lib/components/domains/domain-progress.svelte'
export { EMPTY_REGISTRANT } from './core/src/lib/domains/registrant-defaults'
// Appended (repos on the SDK): the page frame and its header pieces, form fields, and `resolve`.
export { default as PageFrame } from './core/src/lib/components/page/page-frame.svelte'
export { default as SectionHeader } from './core/src/lib/components/page/section-header.svelte'
export { Input } from './core/src/lib/components/ui/input'
export { SearchField } from './core/src/lib/components/ui/search-field'
export { Label } from './core/src/lib/components/ui/label'
// ── appended (contacts on the SDK) ────────────────────────────────────────────────────────────
export { Textarea } from './core/src/lib/components/ui/textarea'
export { default as InfoPopover } from './core/src/lib/components/ui/info-popover.svelte'
/** Sortable table headers and the sort they drive. */
export { default as SortableHead } from './core/src/lib/table/sortable-head.svelte'
export { nextSort, sortRows, type SortState } from './core/src/lib/table/sort'
/** The microphone button (dictation into a text field) and how a transcript joins a draft. */
export { default as VoiceDictation } from './core/src/lib/voice/voice-dictation.svelte'
export { appendVoiceTranscript, VOICE_TRANSCRIBE_URL } from './core/src/lib/voice/transcribe-voice-clip'
/** The one error shape a page shows (`<ErrorNotice>`), read from a form result or a JSON body. */
export { shownErrorOf, type AgentReport, type ShownError } from './core/src/lib/errors/agent-report'
export { deserialize } from '$app/forms'
export { resolve } from '$app/paths'
export { default as PageHeader } from './core/src/lib/components/page/page-header.svelte'
// Appended (contribute on the SDK): the popover, Enter-to-send, voice dictation, and the
// `invalidate` / `resolve` island shims.
export * as Popover from './core/src/lib/components/ui/popover'
export { enterSends } from './core/src/lib/components/keys/enter-sends'
export { invalidate } from '$app/navigation'
// ── wave 5 groundwork (messages/calls on the SDK, appended) ────────────────────────────────────
// Dialogs, avatars, the public (signed-out) frame, the PWA badge and notifications banner, the
// event form's sections and guest picker, the co-workers' AI mark.
export * as Dialog from './core/src/lib/components/ui/dialog'
export { default as UserAvatar } from './core/src/lib/components/user-avatar.svelte'
export { default as PublicFrame } from './core/src/lib/components/page/public-frame.svelte'
export { syncAppBadge, totalUnread, type BadgeNavigator } from './core/src/lib/pwa/badge'
export { default as NotificationsBanner } from './core/src/lib/pwa/notifications-banner.svelte'
export { default as EventFormSections } from './core/src/lib/components/event-form/event-form-sections.svelte'
export { default as GuestPicker } from './core/src/lib/components/event-form/guest-picker.svelte'
export { default as AiMark } from './core/src/lib/coworkers/ai-mark.svelte'
/**
 * Presence in the browser. `getSelfPresence`, `getCompanyPresence` and `getPresenceFocus` are the
 * core's client bridges `presence.self`, `presence.company`, `presence.focus`
 * (contracts/host-surface.lock.json `clientBridges`): in a module island the build resolves these
 * specifiers to the bridges, so an island reads the shell's one keeper, never a copy.
 */
export { getSelfPresence, type MyPresenceView, type SelfPresence } from './core/src/lib/messages/self-presence.svelte'
export {
  getCompanyPresence,
  type CompanyPresence,
  type CompanyPresenceEntry,
  type PresencePerson,
} from './core/src/lib/presence/company-presence.svelte'
export { getPresenceFocus, declarePresenceFocus, type PresenceFocus } from './core/src/lib/presence/focus.svelte'
export { default as PresenceStack } from './core/src/lib/presence/presence-stack.svelte'
export { stackWidth } from './core/src/lib/presence/stack-width'
export { parseWhereReport, sameWhere, DASHBOARD_AREA, type WhereItem, type WhereReport, type WhereView } from './core/src/lib/presence/where'
/**
 * Voice, extended (the microphone button and `appendVoiceTranscript` are above): voice messages
 * (recorder session, timer, mic level), the speech check of a clip before upload, the microphone a
 * person chose, the dictation field and inserting a transcript at the cursor.
 */
export {
  createVoiceMessageSession,
  formatVoiceTimer,
  IDLE_VOICE_VIEW,
  isVoiceRecordingSupported,
  micLevelFromSamples,
  VOICE_MESSAGE_MAX_MS,
  type VoiceFailure,
  type VoiceMessageOptions,
  type VoiceMessageSession,
  type VoiceMessageView,
  type VoiceRecording,
} from './core/src/lib/voice/voice-message'
export { clipHasSpeechLevelSound, decodeClip, type DecodedClip } from './core/src/lib/voice/clip-speech'
export {
  browserMicrophoneDeps,
  ChosenMicrophoneUnavailable,
  openMicrophone,
  STALE_MICROPHONE_NOTE,
  type OpenedMicrophone,
} from './core/src/lib/voice/microphone'
export { default as DictationField } from './core/src/lib/voice/dictation-field.svelte'
export { dictateInto, inputTakesDictation, spliceTranscript, type DictationTarget } from './core/src/lib/voice/dictation-insert'
// Appended (calendar on the SDK): the dialog, the event form's shared sections (notes, guests; Calls'
// new-call form uses them too), the calendar's swipe gesture and goto (island shim).
export { swipe } from './core/src/lib/gestures/swipe-action'
export type { Swipe } from './core/src/lib/gestures/swipe'
export { goto } from '$app/navigation'
// ── appended (brand on the SDK) ──────────────────────────────────────────────────────────────────
// The checkbox and the dialog (Material, Social uploads, the design system view), the class helper and
// its prop types, dictation into a field, and the Company area's header with Brand's tabs (the area nav
// is the core's shell: Brand's tab list and labels stay there). Showcase-only components (alert, badge,
// breadcrumb, card, select, switch, table, tabs) are Brand's own copies, not here (bounded vendoring).
export { Checkbox } from './core/src/lib/components/ui/checkbox'
export { dialogSurfaceClass } from './core/src/lib/components/ui/dialog/dialog-surface'
export { cn, type WithElementRef, type WithoutChild, type WithoutChildren, type WithoutChildrenOrChild } from './core/src/lib/utils.js'
export { default as CompanyHeader } from './core/src/lib/components/page/company-header.svelte'
export { BRAND_TABS, currentAreaTab, openableTabs, type AreaTab } from './core/src/lib/shell/area-nav'
export { appHref } from './core/src/lib/shell/href'
export { replaceState } from '$app/navigation'
// ── messages on the SDK (appended) ─────────────────────────────────────────────────────────────
/**
 * Another module's embed inside a module page (`embedsOf(ctx).load(event, '<id>.<name>')` in the
 * page's load, then `<ModuleEmbed embed={data.x} props={…} />`): null renders nothing (the module is
 * not loaded or switched off); a loaded module without that embed throws in the load (loud). `props`
 * reach the embed as fields of its `data` once the island mounts (the server render has none).
 */
export { default as ModuleEmbed } from './core/src/lib/components/module-embed.svelte'
/** How a removed member reads (never their name), in the page's language. */
export { formerMemberLabel } from './core/src/lib/members/former-member'
/** The Enter-sends rule of a single key press (the composer's own key handler). */
export { isSendKey } from './core/src/lib/components/keys/enter-sends'
/**
 * Presence views of the shell (the core's; PresenceStack above draws with the same dot): the status
 * dot, its words, and the frames of /api/messages/presence/stream folded into a map.
 */
export { default as PresenceDot } from './core/src/lib/messages/presence-dot.svelte'
export {
  applyPresence,
  presenceLabel,
  presenceOf as presenceIn,
  type PresenceFrame,
  type PresenceMap,
  type PresenceStatus,
  type PresenceView,
} from './core/src/lib/messages/presence'
/**
 * A co-worker's profile panel (co-workers' embed `coworkers.profile-panel`): `openCoworkerProfile(id)`
 * asks the page's nucleus layout to open it (`?coworker=<id>`; Messages, from a co-worker's name).
 */
export { openCoworkerProfile } from './core/src/lib/coworkers/open-profile'
// ── calls on the SDK (appended): the call feed and the call this browser is in are the core's client
// bridges `calls.live` and `calls.presence` (the core owns the bridge state; in an island these
// specifiers resolve to the bridges), SvelteKit navigation (goto is above), and the guest picker's email rule.
export { getLiveCalls, type CallStreamSource, type LiveCalls } from './core/src/lib/calls/live-calls.svelte'
export {
  browserPresenceChannel,
  CallPresence,
  getCallPresence,
  PRESENCE_CHANNEL,
  type PresenceChannel,
  type PresenceMessage,
  type PresentCall,
  type TrackedCall,
} from './core/src/lib/calls/call-presence.svelte'
export { afterNavigate, beforeNavigate } from '$app/navigation'
export { isEmail, type EmailGuest } from './core/src/lib/components/event-form/email-guest'
// Appended (co-workers on the SDK; the Company header is above, from brand): the org chart (core: Settings → Org chart shows
// it too; it posts ?/setPosition to the page that places it) with its action feedback; the @handle chip
// (shell-wide); the avatar crop; the AI usage period line; a weekly rhythm in words.
export { default as OrgDiagram } from './core/src/lib/coworkers/org-diagram.svelte'
export { default as ActionFeedback } from './core/src/lib/coworkers/action-feedback.svelte'
export { feedbackFor, type ActionFeedback as ActionFeedbackView } from './core/src/lib/coworkers/action-result'
export { default as MentionHandle } from './core/src/lib/coworkers/mention-handle.svelte'
export { initialCrop, sourceRect } from './core/src/lib/profile/crop'
export { AVATAR_SIZE } from './core/src/lib/profile/profile'
export { formatTokens } from './core/src/lib/ai-usage/format'
export { AI_USAGE_PERIODS, formatShown, periodLabel, shownAmount, type AiUsagePeriod } from './core/src/lib/ai-usage/period'
export type { AiBilling } from './core/src/lib/ai-usage/billing'
export { rhythmLine, WEEKDAY_LABELS } from './core/src/lib/memory/rhythm-line'
// ── drive step 2 (appended): Drive's browser code (the checkbox and navigation guards are above,
// brand's and calls'), and the office format facts (contracts/sdk/official/documents.ts, pure).
export {
  hasOfficeSignature,
  isOfficeKind,
  OFFICE_KINDS,
  OFFICE_LABEL,
  OFFICE_MIME,
  OfficeNotSupportedError,
  READ_ONLY_OFFICE_KINDS,
  XLSM_MIME,
  type OfficeKind,
} from '../documents'
// ── drive step 4 (appended): the alert dialog (the parts Drive's sheet editor uses), and the stale-
// build check of a lazily loaded chunk with its reload notice (the core's keeper, through the
// `app.update` client service in an island).
export * as AlertDialog from './alert-dialog'
export { AppUpdatedError, loadChunk, type CheckUpdated } from './core/src/lib/app-update/detect'
export { checkUpdated, reloadPage } from './core/src/lib/app-update/state.svelte'
export { default as AppUpdatedNotice } from './core/src/lib/components/app-updated-notice.svelte'
// ── agenda (appended): the meeting agenda editor shared by Calls (New call, the call's agenda overlay) and
// Calendar (an event's video call): ordered points with optional planned minutes; agendaInput turns the
// rows into what calls.schedule / calls.agenda_set / calendar.create_event's agenda take.
export { default as AgendaField } from './core/src/lib/components/event-form/agenda-field.svelte'
export {
  agendaInput,
  moveRow,
  newRow,
  rowsOf,
  type AgendaPointInput,
  type AgendaRow,
} from './core/src/lib/components/event-form/agenda-rows'
// ── records UI (appended; plan/phase-crm.md C2, coreApi 1.6.0) ─────────────────────────────────────
// The core's generic table, board, toolbar and record page (after Attio's), over one serialisable view
// model. Presentational: a module maps its own tools onto RecordAttribute / RecordRow / ViewState and
// handles the callbacks; the kernel decides how records look. The CRM is the first client.
export {
  RecordsTable,
  RecordsBoard,
  RecordsToolbar,
  RecordPage,
  RecordTimeline,
  RecordFields,
  RecordHighlights,
  RecordLists,
  RelatedRecords,
  ValueDisplay,
  ValueEditor,
  EditPopover,
  OptionPicker,
  AttributeTypeIcon,
  RECORD_TABS,
  ATTRIBUTE_TYPES,
  FILTER_OPERATORS,
  RECORD_COLORS,
  TIMELINE_KINDS,
  OPERATORS_BY_TYPE,
  UNARY_OPERATORS,
  applyView,
  clauseIsComplete,
  compareValues,
  matches,
  moveColumn,
  newClause,
  operandKind,
  resizeColumn,
  sortBy,
  toggleColumn,
  viewsDiffer,
  withOperator,
  formatCurrency,
  formatDate,
  operatorLabel,
  TONE as RECORD_TONE,
  valueText,
  type AttributeConfigs,
  type AttributeSuggestion,
  type AttributeType,
  type FilterClause,
  type FilterOperator,
  type FilterValue,
  type MemberRef,
  type OperandKind,
  type PickerOption,
  type RecordAttribute,
  type RecordColor,
  type RecordListEntry,
  type RecordRef,
  type RecordRow,
  type RecordTab,
  type RecordValue,
  type RelatedGroup,
  type SavedView,
  type SearchMembers,
  type SearchRecords,
  type SelectOption,
  type SortClause,
  type SortDirection,
  type Stage,
  type TimelineItem,
  type TimelineKind,
  type ValueOf,
  type ViewColumn,
  type ViewKind,
  type ViewState,
} from './core/src/lib/components/records'
// ── appended (the one title slot, owner 2026-12-20) ───────────────────────────────────────────
/**
 * The title row alone (mark, h1, "?", status pill, actions): the pane's first 64px row. A module
 * with a second sidebar (Messages' conversation list) heads that sidebar with it (`class="px-6"`
 * plus a hairline) so its title sits exactly where `PageHeader` puts every other area's.
 */
export { default as PageTitle } from './core/src/lib/components/page/page-title.svelte'
// ── appended (calendar redesign, owner 2026-12-19): shadcn-svelte's own parts, the standard library ──
/**
 * The registry components a form or settings page composes from (https://www.shadcn-svelte.com/docs/components):
 * Select (drop-downs), Switch, Command (+ Popover: the combobox), Toggle Group, Field (label, description,
 * separator, horizontal rows), Button Group, Badge. Inside a Dialog (z-[60]) give Select/Popover content
 * `class="z-[70]"`. The guest picker's contacts answer is `GuestSuggestion` (email.recipient_suggest's shape).
 */
export * as Select from './core/src/lib/components/ui/select'
export { Switch } from './core/src/lib/components/ui/switch'
export * as Command from './core/src/lib/components/ui/command'
/** Action menus (⋯ menus, row actions, width pickers). Glass surface built in — never hand-build an absolute dropdown (owner 2026-12-21). */
export * as DropdownMenu from './core/src/lib/components/ui/dropdown-menu'
export * as ToggleGroup from './core/src/lib/components/ui/toggle-group'
export * as Field from './core/src/lib/components/ui/field'
export * as ButtonGroup from './core/src/lib/components/ui/button-group'
export { Badge } from './core/src/lib/components/ui/badge'
export type { GuestSuggestion } from './core/src/lib/components/event-form/email-guest'
// ── appended (remembered view settings, owner 2026-12-21) ───────────────────────────────────────
/** A board's view, filter or sort kept per browser across visits (localStorage). */
export { rememberedValue, oneOf, sortStateOf } from './core/src/lib/stores/remembered-view'
/** The pill tab track with the sliding white pill (owner 2026-12-21: one tab style). */
export { default as PillTabs } from './core/src/lib/components/page/pill-tabs.svelte'
// ── appended (the kit, owner 2026-12-21: shadcn for everything, one central style) ────────────────
/** Heading (level 1 page, 2 section, 3 card/panel/dialog) and Text (body/small/mono, muted) — the type scale. */
export { Heading, Text } from './core/src/lib/components/ui/typography'
/** The avatar in four sizes (sm 24, default 32, lg 48, xl 96); UserAvatar renders a person on it. */
export * as Avatar from './core/src/lib/components/ui/avatar'
/** A list row: media (icon/avatar), content (title, description), actions — every clickable row is an Item. */
export * as Item from './core/src/lib/components/ui/item'
/** The empty state: icon, title, description, action. */
export * as Empty from './core/src/lib/components/ui/empty'
export * as Kbd from './core/src/lib/components/ui/kbd'
export { Spinner } from './core/src/lib/components/ui/spinner'
/** One of N with radio semantics (a form choice); a view switch is PillTabs (role radiogroup when it is a choice). */
export * as RadioGroup from './core/src/lib/components/ui/radio-group'
