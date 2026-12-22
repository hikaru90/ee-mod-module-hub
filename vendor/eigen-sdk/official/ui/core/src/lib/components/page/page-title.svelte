<script lang="ts">
  import type { Snippet } from 'svelte'
  import InfoPopover from '../ui/info-popover.svelte'
  import { m } from '../../paraglide/messages.js'
  import { iconFor } from '../../shell/module-icon'
  import { markOf } from '../../shell/module-tone'
  import StatusPill from './status-pill.svelte'
  import { Heading } from '../ui/typography'

  /**
   * The one title slot (owner, 2026-12-20; docs/design-system.md › Page frame): an area's
   * mark and title sit in the pane's first 80px row, vertically centred (the 32px mark 24px
   * below the pane's top edge, the same 24px as its left inset — owner 2026-12-20) — the same row in
   * every layout. A standalone page gets it through `PageHeader` inside `PageFrame` (the
   * frame's 24px side inset); an app-style area with a second sidebar (Drive's rail,
   * Messages' conversation list) puts it at the top of that sidebar with `class="px-6"`
   * and its hairline, so the mark lands 24px from the pane edge either way.
   *
   * `part` (the area's module id) shows the part's mark — its icon on its website colour;
   * `muted` greys it (a switched-off module). The `info` "?" and the status pill follow
   * the title; `actions` sit at the row's right end. On a narrow pane the actions wrap
   * under the title instead of being clipped.
   */
  let {
    title,
    part,
    muted = false,
    info,
    infoLabel,
    infoTestId = 'page-info',
    status,
    actions,
    class: className = '',
    testid,
  }: {
    title: string
    part?: string | null
    muted?: boolean
    info?: Snippet
    infoLabel?: string
    infoTestId?: string
    status?: { label: string; on: boolean } | null
    actions?: Snippet
    class?: string
    testid?: string
  } = $props()

  const Icon = $derived(part ? iconFor(part) : null)
</script>

<div
  class="flex min-h-(--title-row-h) min-w-0 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 {className}"
  data-page-head
  data-testid={testid}
>
  <div class="flex min-w-0 items-center gap-3">
    {#if part && Icon}
      <span
        class="mark mark-{muted ? 'grey' : markOf(part)} flex size-(--control-h) shrink-0 items-center justify-center rounded-[0.625rem]"
        aria-hidden="true"
        data-muted={muted || undefined}
        data-testid="page-mark"
      >
        <Icon class="size-(--icon)" strokeWidth={1.75} />
      </span>
    {/if}
    <Heading level={1}><span class="truncate">{title}</span></Heading>
    {#if info}<InfoPopover label={infoLabel ?? m.nav_page_about({ title })} testid={infoTestId} children={info} />{/if}
    {#if status}<StatusPill label={status.label} on={status.on} />{/if}
  </div>
  {#if actions}
    <!-- No ml-auto (owner 2026-12-22, phones): on one line the row's justify-between puts the actions right; wrapped
         under the title they start at its left edge instead of hanging off the right. -->
    <div class="flex min-w-0 flex-wrap items-center gap-2" data-testid="page-actions">
      {@render actions()}
    </div>
  {/if}
</div>
