<script lang="ts">
  import { Heading } from '../ui/typography'
  /* eslint-disable svelte/no-navigation-without-resolve -- hrefs arrive in the view model, already resolved by the module (or mailto:/tel:/external) */
  import ArrowRightLeft from '@lucide/svelte/icons/arrow-right-left'
  import Mail from '@lucide/svelte/icons/mail'
  import Phone from '@lucide/svelte/icons/phone'
  import SquareCheckBig from '@lucide/svelte/icons/square-check-big'
  import StickyNote from '@lucide/svelte/icons/sticky-note'
  import Video from '@lucide/svelte/icons/video'
  import { Button } from '../ui/button'
  import { m } from '../../paraglide/messages.js'
  import { dayLabel, formatTime, localDay, timelineKindLabel } from './format'
  import type { TimelineItem } from './types'

  /**
   * A record's activity, newest first and grouped by day (plan/phase-crm.md C2): mail, meetings, calls,
   * notes, tasks and stage changes on one thin line, each with who and when, linking to the thing itself.
   */
  let {
    items,
    loading = false,
    hasMore = false,
    onLoadMore,
    today = localDay(new Date().toISOString()),
    empty,
  }: {
    items: TimelineItem[]
    loading?: boolean
    hasMore?: boolean
    onLoadMore?: () => void | Promise<void>
    /** The local day (YYYY-MM-DD) "Today" and "Yesterday" are counted from. */
    today?: string
    /** What an empty timeline says (a default line otherwise). */
    empty?: string
  } = $props()

  const ICONS = { mail: Mail, meeting: Video, call: Phone, note: StickyNote, task: SquareCheckBig, stage: ArrowRightLeft } as const

  const days = $derived.by(() => {
    const sorted = [...items].sort((a, b) => b.at.localeCompare(a.at))
    const groups: { day: string; items: TimelineItem[] }[] = []
    for (const item of sorted) {
      const day = localDay(item.at)
      const last = groups.at(-1)
      if (last && last.day === day) last.items.push(item)
      else groups.push({ day, items: [item] })
    }
    return groups
  })
</script>

<div class="flex flex-col gap-5" data-testid="record-timeline" aria-busy={loading}>
  {#each days as group (group.day)}
    <section class="flex flex-col gap-1" aria-label={dayLabel(group.day, today)}>
      <Heading level={3} as="h4" class="pb-1 text-muted-foreground">{dayLabel(group.day, today)}</Heading>
      <ol class="flex flex-col">
        {#each group.items as item, i (item.id)}
          {@const Icon = ICONS[item.kind]}
          <li class="relative flex gap-3 pb-4 last:pb-0" data-testid="record-timeline-item" data-kind={item.kind}>
            {#if i < group.items.length - 1}
              <span class="absolute top-7 bottom-0 left-[13px] w-px bg-border" aria-hidden="true"></span>
            {/if}
            <span class="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
              <Icon class="size-3" aria-label={timelineKindLabel(item.kind)} />
            </span>
            <div class="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
              <div class="flex min-w-0 items-baseline gap-2">
                {#if item.href}
                  <a class="truncate text-sm font-medium text-foreground hover:underline" href={item.href}>{item.title}</a>
                {:else}
                  <span class="truncate text-sm font-medium text-foreground">{item.title}</span>
                {/if}
                <time class="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums" datetime={item.at}>{formatTime(item.at)}</time>
              </div>
              <p class="text-xs text-muted-foreground">
                {timelineKindLabel(item.kind)}{#if item.by}<span aria-hidden="true">&nbsp;·&nbsp;</span>{m.records_by({ name: item.by })}{/if}
              </p>
              {#if item.detail}
                <p class="line-clamp-2 text-sm text-muted-foreground">{item.detail}</p>
              {/if}
            </div>
          </li>
        {/each}
      </ol>
    </section>
  {:else}
    {#if !loading}
      <p class="text-sm text-muted-foreground" data-testid="record-timeline-empty">{empty ?? m.records_timeline_empty()}</p>
    {/if}
  {/each}
  {#if loading}
    {#each { length: 3 } as _, i (i)}
      <div class="flex gap-3" aria-hidden="true">
        <span class="size-7 animate-pulse rounded-full bg-muted"></span>
        <span class="flex flex-1 flex-col gap-1.5 pt-1.5"><span class="h-3 w-1/2 animate-pulse rounded bg-muted"></span><span class="h-2.5 w-1/4 animate-pulse rounded bg-muted"></span></span>
      </div>
    {/each}
  {/if}
  {#if hasMore && !loading && onLoadMore}
    <Button
      variant="outline"
      class="self-start"
      onclick={() => onLoadMore()}
      data-testid="record-timeline-more">{m.records_load_more()}</Button
    >
  {/if}
</div>
