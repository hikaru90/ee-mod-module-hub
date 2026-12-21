# Official-module UI kit

`contracts/sdk/official/ui` is the one place an official module's pages get core UI from. A module on
the SDK (modules/sdk-boundary.spec.ts) imports no `$lib/*`, `$app/*` or `$env/*`, its `.svelte` files
included; they import the kit instead:

```svelte
<script lang="ts">
  import { Button, ErrorNotice, docTitle, enhance, page, uiLocale, type PageProps } from '../../../../../contracts/sdk/official/ui'
  import { myMessages } from '../../../messages'
  const t = (key, params) => myMessages.t(key, uiLocale(), params)
</script>
```

Route server files take their types from `ui/types` and the core services from the SDK page host
(`pageHost()` in `../pages.ts`: the signed-in member, registry calls, the error shape).

## How it resolves

The kit re-exports the core's own sources. The module build resolves `$lib/...` for every importer,
so a component reached through the kit is built exactly as when a module imported it directly:

| reached through the kit                         | server build (`server.mjs`)        | client build (island)  |
| ----------------------------------------------- | ---------------------------------- | ---------------------- |
| `$lib/components/**`, `.svelte`                 | bundled, the module's Svelte       | bundled                |
| `$app/forms`, `$app/state` (the shimmed names)  | `module-kit/shims/server/*`        | `module-kit/shims/*`   |
| other `$lib/*` (`docTitle`, the locale)         | host-surface read (lock)           | bundled                |

`scripts/module-build/surface.mjs` follows a module's relative imports into this folder, so the lock
lists what the kit reaches for the modules that use it. A module in its own repo vendors the kit
with the SDK: `scripts/sdk-vendor.mjs` copies the core sources it reaches (transitively, bounded, never
server code) to `vendor/eigen-sdk/official/ui/core/` with `$lib` rewritten to relative paths, compiles
the core messages they use, and keeps the island-shim imports, pointing the module repo at the vendored
shim implementations (`core/manifest.json`). The release build still uses the real core at `.sdk-commit`.

## What it holds

| export                                     | core source                              |
| ------------------------------------------ | ---------------------------------------- |
| `Button`, `buttonVariants`, button types   | `$lib/components/ui/button`              |
| `ErrorNotice`                              | `$lib/components/error-notice.svelte`    |
| `docTitle`                                 | `$lib/shell/title`                       |
| `uiLocale` (paraglide `getLocale`)         | `$lib/paraglide/runtime`                 |
| `enhance`                                  | `$app/forms` (island shim)               |
| `page`                                     | `$app/state` (island shim)               |
| `PageFrame`                                | `$lib/components/page/page-frame.svelte` |
| `PageHeader`                               | `$lib/components/page/page-header.svelte` |
| `PillTabs`                                 | `$lib/components/page/pill-tabs.svelte`   |
| `Heading`, `Text` (the type scale)        | `$lib/components/ui/typography`          |
| `Avatar` (namespace, sizes sm/default/lg/xl) | `$lib/components/ui/avatar`            |
| `Item`, `Empty`, `Kbd` (namespaces), `Spinner` | `$lib/components/ui/{item,empty,kbd,spinner}` |
| `PageTitle` (the 64px title row alone)     | `$lib/components/page/page-title.svelte` |
| `Popover` (namespace)                      | `$lib/components/ui/popover`             |
| `enterSends`                               | `$lib/components/keys/enter-sends`       |
| `VoiceDictation`                           | `$lib/voice/voice-dictation.svelte`      |
| `appendVoiceTranscript`                    | `$lib/voice/transcribe-voice-clip`       |
| `invalidate`                               | `$app/navigation` (island shim)          |
| `resolve`                                  | `$app/paths` (island shim)               |

`ui/locale.ts` exports `uiLocale` alone (no Svelte), for a module's plain label files.
| `PageProps`, `PageServerLoad`, `Actions`, … | `$lib/module-kit/types` (types only)     |
| `invalidateAll`                            | `$app/navigation` (island shim)          |
| `shownErrorOf`, `ShownError`               | `$lib/errors/agent-report`               |
| `StatusPill`                               | `$lib/components/page/status-pill.svelte` |
| `CopyButton`                               | `$lib/components/email/copy-button.svelte` |
| `DomainBuy`, `DomainConnect`, `DomainProgress` | `$lib/components/domains/*` (shared with the welcome wizard) |
| `EMPTY_REGISTRANT`                         | `$lib/domains/registrant-defaults`       |
| `PageFrame`, `SectionHeader`, `StatusPill`  | `$lib/components/page/*.svelte`          |
| `Input`, `Label`                           | `$lib/components/ui/{input,label}`       |
| `resolve`                                  | `$app/paths` (island shim)               |

Adding one: a re-export line in `index.ts` and a row here. Only names the island shims export may be
re-exported from `$app/*` (the build fails on any other). Strings never come from the core catalog:
each module ships its own (`defineMessages`) and translates with `uiLocale()`.

### Appended (contacts on the SDK)

| export                                         | core source                                   |
| ---------------------------------------------- | --------------------------------------------- |
| `Input`, `Label`, `Textarea`                   | `$lib/components/ui/{input,label,textarea}`   |
| `InfoPopover`                                  | `$lib/components/ui/info-popover.svelte`      |
| `SectionHeader`                                | `$lib/components/page/section-header.svelte`  |
| `SortableHead`, `nextSort`, `sortRows`, `SortState` | `$lib/table/sortable-head.svelte`, `$lib/table/sort` |
| `VoiceDictation`, `appendVoiceTranscript`, `VOICE_TRANSCRIBE_URL` | `$lib/voice/*`             |
| `shownErrorOf`, `AgentReport`, `ShownError`    | `$lib/errors/agent-report`                    |
| `deserialize`                                  | `$app/forms` (island shim)                    |
| `invalidateAll`                                | `$app/navigation` (island shim)               |
| `resolve`                                      | `$app/paths` (island shim)                    |

Component specs take browser doubles (the microphone) from `ui/test-doubles.ts`, never a page.

### Appended (calendar on the SDK)

| export                                         | core source                                   |
| ---------------------------------------------- | --------------------------------------------- |
| `Dialog` (namespace)                           | `$lib/components/ui/dialog`                   |
| `EventFormSections`                            | `$lib/components/event-form/event-form-sections.svelte` (Calls' new-call form uses it too) |
| `swipe`, `Swipe`                               | `$lib/gestures/swipe-action`, `$lib/gestures/swipe` |
| `goto`                                         | `$app/navigation` (island shim)               |

### Appended (drive step 4)

| export                                         | core source                                   |
| ---------------------------------------------- | --------------------------------------------- |
| `AlertDialog` (namespace: `Root`, `Content`, `Header`, `Title`, `Description`, `Footer`, `Cancel`) | `$lib/components/ui/alert-dialog/*.svelte` (through `ui/alert-dialog.ts`: only these parts are vendored) |
| `AppUpdatedError`, `loadChunk`, `CheckUpdated` | `$lib/app-update/detect`                      |
| `checkUpdated`, `reloadPage`                   | `$lib/app-update/state.svelte` (client service `app.update` in an island) |
| `AppUpdatedNotice`                             | `$lib/components/app-updated-notice.svelte`   |
| `sideSwipe` (`ui/test-doubles.ts`, specs only) | `$lib/gestures/side-swipe-action` (the shell's gesture) |

### Appended (records UI, plan/phase-crm.md C2; coreApi 1.6.0)

The core's generic records UI, after Attio's table, board and record page. Presentational: a module maps
its tools onto the view model and handles the callbacks; the kernel owns the look. The CRM is the first
client; Contacts and Drive tables can follow. All from `$lib/components/records` (its `index.ts`).

| export                                         | core source                                   |
| ---------------------------------------------- | --------------------------------------------- |
| `RecordsTable`                                 | `records/records-table.svelte` (sticky title column, type-aware cells, inline edit, resize/reorder/hide columns, header menu, row selection + bulk bar, load more, j/k/e/Enter/Esc) |
| `RecordsBoard`                                 | `records/records-board.svelte` (kanban by a status attribute, count + sum per stage, drag to move/reorder, add per stage) |
| `RecordsToolbar`                               | `records/records-toolbar.svelte` (view tabs, Table/Board, filter builder, sort, fields, save / save as new, "/" opens the filter) |
| `RecordPage`, `RECORD_TABS`, `RecordTab`       | `records/record-page.svelte` (header + actions, highlights, tabs by snippet, Details panel with AI suggestions) |
| `RecordTimeline`, `RecordFields`, `RecordHighlights`, `RecordLists`, `RelatedRecords` | `records/*.svelte` (the record page's parts, usable alone) |
| `ValueDisplay`, `ValueEditor`, `EditPopover`, `OptionPicker`, `PickerOption`, `AttributeTypeIcon` | `records/editors/*`, `records/type-icon.svelte` (the shared per-type display and editors) |
| view model types (`RecordAttribute`, `RecordRow`, `RecordValue`, `ValueOf`, `AttributeConfigs`, `ViewState`, `SavedView`, `ViewColumn`, `FilterClause`, `FilterOperator`, `FilterValue`, `SortClause`, `Stage`, `SelectOption`, `MemberRef`, `RecordRef`, `TimelineItem`, `AttributeSuggestion`, `RecordListEntry`, `RelatedGroup`, `SearchMembers`, `SearchRecords`, …) and `ATTRIBUTE_TYPES`, `FILTER_OPERATORS`, `RECORD_COLORS`, `TIMELINE_KINDS` | `records/types.ts` |
| `OPERATORS_BY_TYPE`, `UNARY_OPERATORS`, `operandKind`, `newClause`, `withOperator`, `clauseIsComplete`, `matches`, `compareValues`, `applyView`, `sortBy`, `moveColumn`, `toggleColumn`, `resizeColumn`, `viewsDiffer` | `records/view.ts` (the filter/sort rules; the records query takes the same clauses) |
| `formatCurrency`, `formatDate`, `operatorLabel`, `valueText`, `RECORD_TONE` | `records/format.ts` |
| `Select`, `Switch`, `Command`, `ToggleGroup`, `Field`, `ButtonGroup`, `Badge` (shadcn-svelte registry parts), `GuestSuggestion` | `$lib/components/ui/*`, `$lib/components/event-form/email-guest` |

### Appended (remembered view settings)

| export                                  | core source                     |
| --------------------------------------- | ------------------------------- |
| `rememberedValue`, `oneOf`, `sortStateOf` | `$lib/stores/remembered-view` |
| `PillTabs`                              | `$lib/components/page/pill-tabs.svelte` |

## Floating surfaces are glass, and always a shadcn part (owner, 2026-12-21)

Everything that floats over the page is a shadcn-svelte part, never a hand-built absolute div:
action menus → `DropdownMenu`, pickers/panels/autocompletes → `Popover` (+ `Command` for a
searchable list), drop-downs → `Select`. Their content carries the core `glass` utility
(`src/routes/layout.css`: frosted, slightly translucent, strong blur), so the look changes in one
place. Don't add bg/border/shadow/rounded to the content. Rows keep plain `hover:bg-muted` /
`bg-accent`: glass redeclares both as a translucent foreground tint, so hovers never punch a solid
block into it. Toasts and inline tooltips stay solid.
