<script lang="ts">
  import { RECORD_TABS, type RecordTab } from './types'
  import type { Snippet } from 'svelte'
  import { Button } from '../ui/button'
  import UserAvatar from '../user-avatar.svelte'
  import { m } from '../../paraglide/messages.js'
  import RecordFields from './record-fields.svelte'
  import RecordHighlights from './record-highlights.svelte'
  import type { AttributeSuggestion, RecordAttribute, RecordRow, RecordValue, SearchMembers, SearchRecords } from './types'

  /**
   * One record (plan/phase-crm.md C2), after Attio's record page: a header (picture, title, the page's
   * quick actions), the computed system attributes as a highlights strip, the main area with tabs
   * (Activity, Notes, Lists, Related: each a snippet the page passes; a tab without one is not shown),
   * and the Details panel on the right (or left) with every other attribute, edited in place, with
   * AI-suggested values to accept.
   */
  let {
    record,
    attributes,
    objectLabel = null,
    heading = 'h2',
    panel = 'right',
    tab = $bindable(),
    counts = {},
    onEdit,
    suggestions = [],
    onAcceptSuggestion,
    onDismissSuggestion,
    searchMembers = null,
    searchRecords = null,
    actions,
    activity,
    notes,
    lists,
    related,
  }: {
    record: RecordRow
    /** All attributes: `system` ones fill the highlights, the rest the Details panel (in this order). */
    attributes: RecordAttribute[]
    /** What kind of record this is, over the title ("Company"). */
    objectLabel?: string | null
    /** The title's heading level (h2 under a page header that holds the page's one h1). */
    heading?: 'h1' | 'h2'
    panel?: 'left' | 'right'
    /** The open tab (the first one given, until someone picks another). */
    tab?: RecordTab
    counts?: Partial<Record<RecordTab, number>>
    onEdit?: (recordId: string, attributeId: string, value: RecordValue) => void | Promise<void>
    suggestions?: AttributeSuggestion[]
    onAcceptSuggestion?: (suggestion: AttributeSuggestion) => void | Promise<void>
    onDismissSuggestion?: (suggestion: AttributeSuggestion) => void | Promise<void>
    searchMembers?: SearchMembers | null
    searchRecords?: SearchRecords | null
    /** Quick actions in the header (Compose email, Add to list). */
    actions?: Snippet
    activity?: Snippet
    notes?: Snippet
    lists?: Snippet
    related?: Snippet
  } = $props()

  const uid = $props.id()
  const bodies = $derived({ activity, notes, lists, related })
  const tabs = $derived(RECORD_TABS.filter((t) => bodies[t]))
  const current = $derived(tab && tabs.includes(tab) ? tab : tabs[0])
  const highlights = $derived(attributes.filter((a) => a.system))
  const fields = $derived(attributes.filter((a) => !a.system))

  function label(t: RecordTab): string {
    switch (t) {
      case 'activity':
        return m.records_tab_activity()
      case 'notes':
        return m.records_tab_notes()
      case 'lists':
        return m.records_tab_lists()
      case 'related':
        return m.records_tab_related()
    }
  }

  function onTabKey(e: KeyboardEvent, index: number): void {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = tabs[(index + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
    tab = next
    document.getElementById(`${uid}-tab-${next}`)?.focus()
  }
</script>

<article class="flex flex-col gap-5" data-testid="record-page" data-id={record.id}>
  <header class="flex flex-wrap items-center gap-x-4 gap-y-3">
    <UserAvatar name={record.title} image={record.image ?? null} size="lg" testid="record-page-avatar" />
    <div class="flex min-w-0 flex-1 flex-col">
      {#if objectLabel}<span class="text-xs text-muted-foreground">{objectLabel}</span>{/if}
      <svelte:element this={heading} class="truncate text-xl font-medium tracking-[-0.02em] text-foreground" data-testid="record-page-title"
        >{record.title}</svelte:element
      >
      {#if record.subtitle}<span class="truncate text-sm text-muted-foreground">{record.subtitle}</span>{/if}
    </div>
    {#if actions}<div class="flex flex-wrap items-center gap-2" data-testid="record-page-actions">{@render actions()}</div>{/if}
  </header>

  <RecordHighlights {record} attributes={highlights} />

  <div class={['flex flex-col gap-6 @3xl:items-start', panel === 'left' ? '@3xl:flex-row-reverse' : '@3xl:flex-row']}>
    <section class="flex min-w-0 flex-1 flex-col gap-4" aria-label={record.title}>
      {#if tabs.length}
        <div class="flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-muted p-0.5" role="tablist" aria-label={record.title}>
          {#each tabs as t, i (t)}
            <Button
              variant={t === current ? 'secondary' : 'ghost'}
              id="{uid}-tab-{t}"
              role="tab"
              aria-selected={t === current}
              aria-controls="{uid}-panel-{t}"
              tabindex={t === current ? 0 : -1}
              class={t === current ? '' : 'text-muted-foreground hover:text-foreground'}
              onclick={() => (tab = t)}
              onkeydown={(e) => onTabKey(e, i)}
              data-testid="record-page-tab"
              data-tab={t}
            >
              {label(t)}
              {#if counts[t] !== undefined}<span class="tabular-nums opacity-70">{counts[t]}</span>{/if}
            </Button>
          {/each}
        </div>
        {#if current}
          {@const body = bodies[current]}
          <div id="{uid}-panel-{current}" role="tabpanel" aria-labelledby="{uid}-tab-{current}" data-testid="record-page-panel" data-tab={current}>
            {#if body}{@render body()}{/if}
          </div>
        {/if}
      {/if}
    </section>

    <aside class="flex w-full shrink-0 flex-col gap-2 @3xl:w-[22rem]" aria-labelledby="{uid}-details" data-testid="record-page-details">
      <h3 id="{uid}-details" class="text-xs font-medium text-muted-foreground">{m.records_details()}</h3>
      <div class="rounded-lg border border-border bg-card px-2 py-1.5">
        <RecordFields
          {record}
          attributes={fields}
          {onEdit}
          {suggestions}
          {onAcceptSuggestion}
          {onDismissSuggestion}
          {searchMembers}
          {searchRecords}
        />
      </div>
    </aside>
  </div>
</article>
