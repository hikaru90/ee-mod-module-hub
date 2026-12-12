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
