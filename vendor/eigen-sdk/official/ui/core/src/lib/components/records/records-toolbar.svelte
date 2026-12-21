<script lang="ts">
  import { SearchField } from '../ui/search-field'
  import ArrowDownUp from '@lucide/svelte/icons/arrow-up-down'
  import Columns3 from '@lucide/svelte/icons/columns-3'
  import Kanban from '@lucide/svelte/icons/kanban'
  import ListFilter from '@lucide/svelte/icons/list-filter'
  import Plus from '@lucide/svelte/icons/plus'
  import Table2 from '@lucide/svelte/icons/table-2'
  import Users from '@lucide/svelte/icons/users'
  import X from '@lucide/svelte/icons/x'
  import { tick, type Snippet } from 'svelte'
  import { Button } from '../ui/button'
  import * as Popover from '../ui/popover'
  import { m } from '../../paraglide/messages.js'
  import FilterOperand from './filter-operand.svelte'
  import { operatorLabel } from './format'
  import { FIELD, MENU_ITEM, SELECT, TOOL_BUTTON } from './styles'
  import TypeIcon from './type-icon.svelte'
  import type { FilterClause, FilterOperator, RecordAttribute, SavedView, SearchMembers, SearchRecords, SortClause, ViewKind, ViewState } from './types'
  import { attributeOf, clauseIsComplete, newClause, OPERATORS_BY_TYPE, toggleColumn, viewsDiffer, withOperator } from './view'

  /**
   * The bar above a records table or board (plan/phase-crm.md C2), after Attio's view bar: the saved
   * views as tabs, Table / Board, the filter builder (operators for each attribute type), sorts, the
   * visible fields (the board's card fields, its grouping and sum), and "Save view" / "Save as new"
   * once the view differs from the saved one. "/" anywhere outside a text field opens the filter.
   *
   * Presentational: `view` is the working copy; every change comes back whole through `onViewChange`.
   * Call `filterBy(attributeId)` (bind:this) to open the filter with a new clause on that attribute (the
   * table's header menu "Filter by this").
   */
  let {
    attributes,
    views,
    activeViewId,
    view,
    count = null,
    onViewChange,
    onSelectView,
    onSaveView,
    onSaveAsNew,
    searchMembers = null,
    searchRecords = null,
    actions,
  }: {
    attributes: RecordAttribute[]
    views: SavedView[]
    /** The saved view the working copy started from (null: a view not saved yet). */
    activeViewId: string | null
    view: ViewState
    /** How many records the view holds. */
    count?: number | null
    onViewChange: (view: ViewState) => void
    onSelectView: (id: string) => void
    /** Saves the working copy over the active view. */
    onSaveView?: (view: ViewState) => void | Promise<void>
    /** Saves the working copy as a new view (its name and sharing as typed). */
    onSaveAsNew?: (view: ViewState) => void | Promise<void>
    searchMembers?: SearchMembers | null
    searchRecords?: SearchRecords | null
    /** The page's own buttons on the right ("New deal"). */
    actions?: Snippet
  } = $props()

  const saved = $derived(views.find((v) => v.id === activeViewId) ?? null)
  const dirty = $derived(saved ? viewsDiffer(view, saved) : true)
  const statusAttributes = $derived(attributes.filter((a) => a.type === 'status'))
  const sumCandidates = $derived(attributes.filter((a) => a.type === 'number' || a.type === 'currency'))
  const activeFilters = $derived(view.filters.filter((c) => clauseIsComplete(attributeOf(attributes, c.attribute), c)).length)

  const change = (patch: Partial<ViewState>) => onViewChange({ ...view, ...patch })

  // ── kind ─────────────────────────────────────────────────────────────────────────────────────
  function setKind(kind: ViewKind): void {
    if (kind === view.kind) return
    if (kind === 'board' && !view.groupBy) {
      const first = statusAttributes[0]
      if (!first) return
      change({ kind, groupBy: first.id })
      return
    }
    change({ kind })
  }

  // ── filters ──────────────────────────────────────────────────────────────────────────────────
  let filterOpen = $state(false)
  let filterQuery = $state('')
  let filterSearch = $state<HTMLInputElement | null>(null)
  const addable = $derived(attributes.filter((a) => a.title.toLocaleLowerCase().includes(filterQuery.trim().toLocaleLowerCase())))

  function setClause(index: number, clause: FilterClause): void {
    change({ filters: view.filters.map((c, i) => (i === index ? clause : c)) })
  }
  function removeClause(index: number): void {
    change({ filters: view.filters.filter((_, i) => i !== index) })
  }
  function addClause(attribute: RecordAttribute): void {
    filterQuery = ''
    change({ filters: [...view.filters, newClause(attribute)] })
  }

  /** Opens the filter with its search field focused. */
  export async function focusFilter(): Promise<void> {
    filterOpen = true
    await tick()
    filterSearch?.focus()
  }

  /** Opens the filter with a new clause on `attributeId`. */
  export async function filterBy(attributeId: string): Promise<void> {
    addClause(attributeOf(attributes, attributeId))
    filterOpen = true
    await tick()
  }

  function onWindowKey(e: KeyboardEvent): void {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
    const t = e.target as HTMLElement | null
    if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return
    e.preventDefault()
    void focusFilter()
  }

  function onFilterSearchKey(e: KeyboardEvent): void {
    if (e.key === 'Enter' && addable[0]) {
      e.preventDefault()
      addClause(addable[0])
    }
  }

  // ── sorts ────────────────────────────────────────────────────────────────────────────────────
  let sortOpen = $state(false)
  function setSort(index: number, sort: SortClause): void {
    change({ sorts: view.sorts.map((s, i) => (i === index ? sort : s)) })
  }
  function addSort(): void {
    const free = attributes.find((a) => !view.sorts.some((s) => s.attribute === a.id))
    if (free) change({ sorts: [...view.sorts, { attribute: free.id, direction: 'asc' }] })
  }

  // ── fields ───────────────────────────────────────────────────────────────────────────────────
  let fieldsOpen = $state(false)
  let fieldQuery = $state('')
  const fieldList = $derived.by(() => {
    const q = fieldQuery.trim().toLocaleLowerCase()
    const visible = view.columns.map((c) => attributeOf(attributes, c.attribute))
    const hidden = attributes.filter((a) => !view.columns.some((c) => c.attribute === a.id))
    return [...visible, ...hidden].filter((a) => !q || a.title.toLocaleLowerCase().includes(q))
  })
  const isVisible = (id: string) => view.columns.some((c) => c.attribute === id)

  // ── save ─────────────────────────────────────────────────────────────────────────────────────
  let saveAsOpen = $state(false)
  let newName = $state('')
  let newShared = $state(false)
  let saving = $state(false)
  let saveError = $state<string | null>(null)

  async function run(work: () => void | Promise<void>): Promise<boolean> {
    saving = true
    saveError = null
    try {
      await work()
      return true
    } catch (err) {
      saveError = err instanceof Error ? err.message : String(err)
      return false
    } finally {
      saving = false
    }
  }

  async function saveAsNew(e: SubmitEvent): Promise<void> {
    e.preventDefault()
    const name = newName.trim()
    if (!name || !onSaveAsNew) return
    const save = onSaveAsNew
    if (await run(() => save({ ...view, name, shared: newShared }))) saveAsOpen = false
  }

  function openSaveAs(open: boolean): void {
    saveAsOpen = open
    if (open) {
      newName = saved ? '' : view.name
      newShared = view.shared
    }
  }
</script>

<svelte:window onkeydown={onWindowKey} />

<div class="flex flex-col gap-2" data-testid="records-toolbar">
  <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
    <div class="flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-full bg-muted p-0.5" role="tablist" aria-label={m.records_views()}>
      {#each views as v (v.id)}
        <Button
          variant={v.id === activeViewId ? 'secondary' : 'ghost'}
          role="tab"
          aria-selected={v.id === activeViewId}
          class={v.id === activeViewId ? '' : 'text-muted-foreground hover:text-foreground'}
          onclick={() => onSelectView(v.id)}
          title={v.shared ? m.records_shared() : undefined}
          data-testid="records-view-tab"
          data-id={v.id}
        >
          {#if v.kind === 'board'}<Kanban class="size-3.5" aria-hidden="true" />{:else}<Table2 class="size-3.5" aria-hidden="true" />{/if}
          {v.name}
          {#if v.shared}<Users class="size-3 opacity-70" aria-label={m.records_shared()} />{/if}
        </Button>
      {/each}
    </div>
    {#if count !== null}
      <span class="text-xs text-muted-foreground tabular-nums" data-testid="records-count"
        >{count === 1 ? m.records_count_one({ count }) : m.records_count_other({ count })}</span
      >
    {/if}
    {#if actions}<div class="ml-auto flex items-center gap-2">{@render actions()}</div>{/if}
  </div>

  <div class="flex min-w-0 flex-wrap items-center gap-1.5">
    <div class="inline-flex h-7 items-center gap-0.5 rounded-full bg-muted p-0.5" role="group" aria-label={m.records_layout()}>
      <Button
        variant={view.kind === 'table' ? 'secondary' : 'ghost'}
        size="xs"
        class={view.kind === 'table' ? '' : 'font-normal text-muted-foreground hover:text-foreground'}
        aria-pressed={view.kind === 'table'}
        onclick={() => setKind('table')}
        data-testid="records-kind-table"
      >
        <Table2 class="size-3.5" aria-hidden="true" />{m.records_view_table()}
      </Button>
      <Button
        variant={view.kind === 'board' ? 'secondary' : 'ghost'}
        size="xs"
        class={view.kind === 'board' ? '' : 'font-normal text-muted-foreground hover:text-foreground'}
        aria-pressed={view.kind === 'board'}
        disabled={statusAttributes.length === 0}
        onclick={() => setKind('board')}
        data-testid="records-kind-board"
      >
        <Kanban class="size-3.5" aria-hidden="true" />{m.records_view_board()}
      </Button>
    </div>

    <!-- Filter -->
    <Popover.Root bind:open={filterOpen}>
      <Popover.Trigger class={TOOL_BUTTON} data-testid="records-filter-button">
        <ListFilter class="size-3.5" aria-hidden="true" />{m.records_filter()}
        {#if activeFilters}<span class="rounded-full bg-muted px-1.5 tabular-nums">{activeFilters}</span>{/if}
        <kbd class="hidden rounded border border-border px-1 font-mono text-xs text-muted-foreground sm:inline">/</kbd>
      </Popover.Trigger>
      <Popover.Content align="start" class="w-[34rem] max-w-[calc(100vw-2rem)] gap-2 p-2" data-testid="records-filter-popover">
        {#if view.filters.length}
          <ul class="flex flex-col gap-1.5">
            {#each view.filters as clause, i (`${i}:${clause.attribute}`)}
              {@const attribute = attributeOf(attributes, clause.attribute)}
              <li class="grid grid-cols-[8.5rem_8.5rem_1fr_auto] items-start gap-1.5" data-testid="records-filter-clause">
                <span class="flex h-7 min-w-0 items-center gap-1.5 text-xs font-medium">
                  <TypeIcon type={attribute.type} />
                  <span class="truncate">{attribute.title}</span>
                </span>
                <select
                  class={SELECT}
                  value={clause.operator}
                  onchange={(e) => setClause(i, withOperator(attribute, clause, e.currentTarget.value as FilterOperator))}
                  aria-label={m.records_filter_operator({ attribute: attribute.title })}
                  data-testid="records-filter-operator"
                >
                  {#each OPERATORS_BY_TYPE[attribute.type] as op (op)}<option value={op}>{operatorLabel(op)}</option>{/each}
                </select>
                <div class="min-w-0">
                  <FilterOperand
                    {attribute}
                    {clause}
                    {searchMembers}
                    {searchRecords}
                    onchange={(value) => setClause(i, { ...clause, value })}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  class="text-muted-foreground"
                  onclick={() => removeClause(i)}
                  aria-label={m.records_remove_filter({ attribute: attribute.title })}
                  data-testid="records-filter-remove"
                >
                  <X class="size-3.5" aria-hidden="true" />
                </Button>
              </li>
            {/each}
          </ul>
          <div class="h-px bg-border" role="separator"></div>
        {/if}
        <div class="flex flex-col gap-1">
          <input
            bind:this={filterSearch}
            bind:value={filterQuery}
            class={FIELD}
            placeholder={m.records_add_filter()}
            aria-label={m.records_add_filter()}
            onkeydown={onFilterSearchKey}
            data-testid="records-filter-search"
          />
          <ul class="max-h-48 overflow-y-auto" aria-label={m.records_add_filter()}>
            {#each addable as attribute (attribute.id)}
              <li>
                <button type="button" class={MENU_ITEM} onclick={() => addClause(attribute)} data-testid="records-filter-add" data-attribute={attribute.id}>
                  <TypeIcon type={attribute.type} />{attribute.title}
                </button>
              </li>
            {:else}
              <li class="px-2 py-1.5 text-xs text-muted-foreground">{m.records_no_matches()}</li>
            {/each}
          </ul>
        </div>
      </Popover.Content>
    </Popover.Root>

    <!-- Sort -->
    <Popover.Root bind:open={sortOpen}>
      <Popover.Trigger class={TOOL_BUTTON} data-testid="records-sort-button">
        <ArrowDownUp class="size-3.5" aria-hidden="true" />{m.records_sort()}
        {#if view.sorts.length}<span class="rounded-full bg-muted px-1.5 tabular-nums">{view.sorts.length}</span>{/if}
      </Popover.Trigger>
      <Popover.Content align="start" class="w-96 max-w-[calc(100vw-2rem)] gap-2 p-2" data-testid="records-sort-popover">
        {#if view.sorts.length}
          <ul class="flex flex-col gap-1.5">
            {#each view.sorts as sort, i (`${i}:${sort.attribute}`)}
              <li class="grid grid-cols-[1fr_8rem_auto] items-center gap-1.5" data-testid="records-sort-clause">
                <select
                  class={SELECT}
                  value={sort.attribute}
                  onchange={(e) => setSort(i, { ...sort, attribute: e.currentTarget.value })}
                  aria-label={m.records_sort_field()}
                >
                  {#each attributes as a (a.id)}
                    <option value={a.id} disabled={a.id !== sort.attribute && view.sorts.some((s) => s.attribute === a.id)}>{a.title}</option>
                  {/each}
                </select>
                <select
                  class={SELECT}
                  value={sort.direction}
                  onchange={(e) => setSort(i, { ...sort, direction: e.currentTarget.value === 'desc' ? 'desc' : 'asc' })}
                  aria-label={m.records_sort_direction()}
                  data-testid="records-sort-direction"
                >
                  <option value="asc">{m.records_ascending()}</option>
                  <option value="desc">{m.records_descending()}</option>
                </select>
                <Button
                  variant="ghost"
                  size="icon"
                  class="text-muted-foreground"
                  onclick={() => change({ sorts: view.sorts.filter((_, j) => j !== i) })}
                  aria-label={m.records_remove_sort()}
                >
                  <X class="size-3.5" aria-hidden="true" />
                </Button>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="px-1 text-xs text-muted-foreground">{m.records_no_sorts()}</p>
        {/if}
        <Button variant="ghost" size="xs" class="self-start text-muted-foreground" onclick={addSort} data-testid="records-sort-add">
          <Plus class="size-3.5" aria-hidden="true" />{m.records_add_sort()}
        </Button>
      </Popover.Content>
    </Popover.Root>

    <!-- Fields -->
    <Popover.Root bind:open={fieldsOpen}>
      <Popover.Trigger class={TOOL_BUTTON} data-testid="records-fields-button">
        <Columns3 class="size-3.5" aria-hidden="true" />{view.kind === 'board' ? m.records_card_fields() : m.records_fields()}
      </Popover.Trigger>
      <Popover.Content align="start" class="w-72 gap-2 p-2" data-testid="records-fields-popover">
        {#if view.kind === 'board'}
          <label class="flex items-center justify-between gap-2 text-xs">
            <span class="text-muted-foreground">{m.records_group_by()}</span>
            <select class="{SELECT} w-40" value={view.groupBy ?? ''} onchange={(e) => change({ groupBy: e.currentTarget.value })} data-testid="records-group-by">
              {#each statusAttributes as a (a.id)}<option value={a.id}>{a.title}</option>{/each}
            </select>
          </label>
          <label class="flex items-center justify-between gap-2 text-xs">
            <span class="text-muted-foreground">{m.records_sum()}</span>
            <select
              class="{SELECT} w-40"
              value={view.sumAttribute ?? ''}
              onchange={(e) => change({ sumAttribute: e.currentTarget.value || null })}
              data-testid="records-sum"
            >
              <option value="">{m.records_sum_none()}</option>
              {#each sumCandidates as a (a.id)}<option value={a.id}>{a.title}</option>{/each}
            </select>
          </label>
          <p class="text-xs text-muted-foreground">{m.records_card_fields_hint()}</p>
        {/if}
        <SearchField bind:value={fieldQuery} placeholder={m.records_search_fields()} aria-label={m.records_search_fields()} />
        <ul class="max-h-72 overflow-y-auto">
          {#each fieldList as a (a.id)}
            <li>
              <label class="{MENU_ITEM} cursor-pointer" data-testid="records-field-toggle" data-attribute={a.id}>
                <input
                  type="checkbox"
                  class="size-3.5 accent-[var(--primary)]"
                  checked={isVisible(a.id)}
                  onchange={(e) => change({ columns: toggleColumn(view.columns, a.id, e.currentTarget.checked) })}
                />
                <TypeIcon type={a.type} />
                <span class="truncate">{a.title}</span>
              </label>
            </li>
          {/each}
        </ul>
      </Popover.Content>
    </Popover.Root>

    {#if dirty && (onSaveView || onSaveAsNew)}
      <div class="ml-auto flex items-center gap-1.5" data-testid="records-save">
        <span class="hidden text-xs text-muted-foreground sm:inline">{m.records_unsaved()}</span>
        {#if saved && onSaveView}
          {@const save = onSaveView}
          <Button
            disabled={saving}
            onclick={() => run(() => save(view))}
            data-testid="records-save-view">{m.records_save_view()}</Button
          >
        {/if}
        {#if onSaveAsNew}
          <Popover.Root open={saveAsOpen} onOpenChange={openSaveAs}>
            <Popover.Trigger class={TOOL_BUTTON} data-testid="records-save-as-new">{m.records_save_as_new()}</Popover.Trigger>
            <Popover.Content align="end" class="w-72 p-3">
              <form class="flex flex-col gap-2.5" onsubmit={saveAsNew}>
                <label class="flex flex-col gap-1 text-xs">
                  <span class="text-muted-foreground">{m.records_view_name()}</span>
                  <!-- svelte-ignore a11y_autofocus -->
                  <input bind:value={newName} class={FIELD} required autofocus data-testid="records-new-view-name" />
                </label>
                <label class="flex items-center gap-2 text-xs">
                  <input type="checkbox" class="size-3.5 accent-[var(--primary)]" bind:checked={newShared} data-testid="records-new-view-shared" />
                  {m.records_shared()}
                </label>
                <div class="flex justify-end gap-1.5">
                  <Button variant="ghost" size="xs" class="text-muted-foreground" onclick={() => (saveAsOpen = false)}>{m.records_cancel()}</Button>
                  <Button
                    type="submit"
                    disabled={saving || !newName.trim()}
                    data-testid="records-new-view-save">{m.records_save()}</Button
                  >
                </div>
              </form>
            </Popover.Content>
          </Popover.Root>
        {/if}
      </div>
    {/if}
  </div>
  {#if saveError}
    <p class="text-xs text-destructive" role="alert" data-testid="records-save-error">{saveError}</p>
  {/if}
</div>
