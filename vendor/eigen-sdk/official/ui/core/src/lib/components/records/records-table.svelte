<script lang="ts">
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import EyeOff from '@lucide/svelte/icons/eye-off'
  import ListFilter from '@lucide/svelte/icons/list-filter'
  import Loader from '@lucide/svelte/icons/loader'
  import X from '@lucide/svelte/icons/x'
  import { tick, type Snippet } from 'svelte'
  import { Button } from '../ui/button'
  import * as Popover from '../ui/popover'
  import UserAvatar from '../user-avatar.svelte'
  import { m } from '../../paraglide/messages.js'
  import { cn } from '../../utils.js'
  import EditPopover from './editors/edit-popover.svelte'
  import ValueDisplay from './editors/value-display.svelte'
  import { valueText } from './format'
  import { MENU_ITEM } from './styles'
  import TypeIcon from './type-icon.svelte'
  import type { RecordAttribute, RecordRow, RecordValue, SearchMembers, SearchRecords, SortClause, SortDirection, ViewColumn } from './types'
  import { attributeOf, DEFAULT_COLUMN_WIDTH, moveColumn, resizeColumn, sortBy, toggleColumn } from './view'

  /**
   * The records table (plan/phase-crm.md C2), after Attio's: a dense spreadsheet with the record's
   * picture and title pinned on the left (click opens the record), one column per visible attribute,
   * values drawn for their type and edited in place. Columns resize (drag the header's edge) and
   * reorder (drag the header); each header's menu sorts, filters by it or hides it.
   *
   * Keyboard (focus the table): j/k or ↓/↑ move between rows, h/l or ←/→ between columns, e or Enter
   * edits the cell (opens the record on the title), o opens the record, x or Space selects the row,
   * Esc ends an edit, then clears the selection. "/" (focus the filter) is the toolbar's.
   *
   * Presentational: rows, columns and sorts come in; every change goes out through a callback. Without
   * `onEdit` the cells are read-only; without `onColumnsChange` the columns are fixed.
   */
  let {
    label,
    attributes,
    rows,
    columns,
    titleLabel,
    titleAttribute = null,
    sorts = [],
    selected = $bindable([]),
    loading = false,
    hasMore = false,
    onLoadMore,
    onOpen,
    onEdit,
    onColumnsChange,
    onSortsChange,
    onFilterBy,
    searchMembers = null,
    searchRecords = null,
    bulkActions,
    empty,
    class: className = '',
  }: {
    /** The table's accessible name ("People"). */
    label: string
    attributes: RecordAttribute[]
    rows: RecordRow[]
    /** Visible columns in order (attribute ids, widths). */
    columns: ViewColumn[]
    /** The pinned title column's header ("Name"). */
    titleLabel: string
    /** The attribute the title is (sort and filter by it from the title's header), if there is one. */
    titleAttribute?: string | null
    sorts?: SortClause[]
    /** Ids of the selected rows. */
    selected?: string[]
    loading?: boolean
    hasMore?: boolean
    onLoadMore?: () => void | Promise<void>
    onOpen: (recordId: string) => void
    onEdit?: (recordId: string, attributeId: string, value: RecordValue) => void | Promise<void>
    onColumnsChange?: (columns: ViewColumn[]) => void
    onSortsChange?: (sorts: SortClause[]) => void
    onFilterBy?: (attributeId: string) => void
    searchMembers?: SearchMembers | null
    searchRecords?: SearchRecords | null
    /** The bulk action bar's actions for the selected ids. */
    bulkActions?: Snippet<[string[]]>
    /** What an empty table says (a default line otherwise). */
    empty?: Snippet
    /** Classes for the scrolling grid (its height: by default it fills the window below the page's header). */
    class?: string
  } = $props()

  const shown = $derived(columns.map((c) => ({ column: c, attribute: attributeOf(attributes, c.attribute) })))
  const titleAttr = $derived(titleAttribute ? attributeOf(attributes, titleAttribute) : null)
  const uid = $props.id()
  const gridId = `records-table-${uid}`

  // ── active cell, editing ────────────────────────────────────────────────────────────────────
  /** The active cell: row index and column index (0 = the title column). */
  let at = $state<{ row: number; col: number } | null>(null)
  let editing = $state<{ row: string; attribute: RecordAttribute; anchor: HTMLElement } | null>(null)
  let editError = $state<string | null>(null)
  let grid = $state<HTMLDivElement | null>(null)
  const cellId = (row: number, col: number) => `${gridId}-r${row}-c${col}`

  const selectedSet = $derived(new Set(selected))
  const allSelected = $derived(rows.length > 0 && rows.every((r) => selectedSet.has(r.id)))
  const someSelected = $derived(selected.length > 0 && !allSelected)

  function toggleRow(id: string): void {
    selected = selectedSet.has(id) ? selected.filter((s) => s !== id) : [...selected, id]
  }
  function toggleAll(): void {
    selected = allSelected ? [] : rows.map((r) => r.id)
  }

  const editable = (attribute: RecordAttribute) => Boolean(onEdit) && !attribute.readonly && attribute.type !== 'ai'

  async function focusCell(row: number, col: number): Promise<void> {
    at = { row, col }
    await tick()
    document.getElementById(cellId(row, col))?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  function commit(recordId: string, attribute: RecordAttribute, value: RecordValue): void {
    if (!onEdit) return
    editError = null
    Promise.resolve(onEdit(recordId, attribute.id, value)).catch((err: unknown) => {
      editError = err instanceof Error ? err.message : String(err)
    })
  }

  function startEdit(rowIndex: number, col: number): void {
    const row = rows[rowIndex]
    if (!row) return
    if (col === 0) {
      onOpen(row.id)
      return
    }
    const attribute = shown[col - 1]?.attribute
    if (!attribute || !editable(attribute)) return
    if (attribute.type === 'checkbox') {
      commit(row.id, attribute, row.values[attribute.id] !== true)
      return
    }
    const anchor = document.getElementById(cellId(rowIndex, col))
    if (!anchor) return
    editing = { row: row.id, attribute, anchor }
  }

  /**
   * Back to the grid once the editor has gone: its popover traps focus, so focusing the grid while it
   * is still mounted is pulled back into the editor, which then unmounts and leaves focus on the body.
   */
  async function endEdit(): Promise<void> {
    editing = null
    await tick()
    grid?.focus({ preventScroll: true })
  }

  function onCellClick(rowIndex: number, col: number): void {
    const again = at?.row === rowIndex && at?.col === col
    at = { row: rowIndex, col }
    grid?.focus({ preventScroll: true })
    const attribute = shown[col - 1]?.attribute
    // A checkbox toggles on the first click; other cells edit on a second click (or a double click).
    if (attribute?.type === 'checkbox' || again) startEdit(rowIndex, col)
  }

  function onkeydown(e: KeyboardEvent): void {
    if (editing || e.metaKey || e.ctrlKey || e.altKey) return
    const target = e.target as HTMLElement
    if (target !== grid) return
    const lastRow = rows.length - 1
    const lastCol = shown.length
    const cur = at ?? { row: 0, col: 0 }
    const go = (row: number, col: number) => {
      e.preventDefault()
      void focusCell(Math.max(0, Math.min(lastRow, row)), Math.max(0, Math.min(lastCol, col)))
    }
    if (rows.length === 0) return
    switch (e.key) {
      case 'j':
      case 'ArrowDown':
        return go(at ? cur.row + 1 : 0, cur.col)
      case 'k':
      case 'ArrowUp':
        return go(at ? cur.row - 1 : 0, cur.col)
      case 'l':
      case 'ArrowRight':
        return go(cur.row, cur.col + 1)
      case 'h':
      case 'ArrowLeft':
        return go(cur.row, cur.col - 1)
      case 'e':
      case 'Enter':
        if (!at) return
        e.preventDefault()
        startEdit(at.row, at.col)
        return
      case 'o':
        if (!at) return
        e.preventDefault()
        onOpen(rows[at.row].id)
        return
      case 'x':
      case ' ':
        if (!at) return
        e.preventDefault()
        toggleRow(rows[at.row].id)
        return
      case 'Escape':
        if (selected.length) {
          e.preventDefault()
          selected = []
        } else if (at) {
          e.preventDefault()
          at = null
        }
        return
    }
  }

  // ── columns: resize, reorder, header menu ───────────────────────────────────────────────────
  let resizing = $state<{ attribute: string; startX: number; startWidth: number; width: number } | null>(null)
  let dragging = $state<string | null>(null)
  let dropBefore = $state<string | null | undefined>(undefined)
  /** Whose header menu is open: an attribute id, or the title column's. */
  let menuOpen = $state<{ title: true } | { attribute: string } | null>(null)
  const menuIs = (attribute: string) => menuOpen !== null && 'attribute' in menuOpen && menuOpen.attribute === attribute

  const widthOf = (c: ViewColumn) => (resizing?.attribute === c.attribute ? resizing.width : (c.width ?? DEFAULT_COLUMN_WIDTH))
  const TITLE_WIDTH = 260
  const tableWidth = $derived(TITLE_WIDTH + shown.reduce((n, s) => n + widthOf(s.column), 0))

  function startResize(e: PointerEvent, column: ViewColumn): void {
    if (!onColumnsChange) return
    e.preventDefault()
    e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const w = column.width ?? DEFAULT_COLUMN_WIDTH
    resizing = { attribute: column.attribute, startX: e.clientX, startWidth: w, width: w }
  }
  function moveResize(e: PointerEvent): void {
    if (!resizing) return
    resizing = { ...resizing, width: Math.max(80, Math.min(640, resizing.startWidth + e.clientX - resizing.startX)) }
  }
  function endResize(): void {
    if (!resizing || !onColumnsChange) return
    const { attribute, width } = resizing
    resizing = null
    onColumnsChange(resizeColumn(columns, attribute, width))
  }
  function resizeByKey(e: KeyboardEvent, column: ViewColumn): void {
    if (!onColumnsChange || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    onColumnsChange(resizeColumn(columns, column.attribute, (column.width ?? DEFAULT_COLUMN_WIDTH) + (e.key === 'ArrowRight' ? 16 : -16)))
  }

  function onDragStart(e: DragEvent, attribute: string): void {
    if (!onColumnsChange || resizing) {
      e.preventDefault()
      return
    }
    dragging = attribute
    e.dataTransfer?.setData('text/plain', attribute)
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
  }
  function onDragOver(e: DragEvent, index: number): void {
    if (!dragging) return
    e.preventDefault()
    const th = e.currentTarget as HTMLElement
    const rect = th.getBoundingClientRect()
    const after = e.clientX > rect.left + rect.width / 2
    dropBefore = after ? (shown[index + 1]?.column.attribute ?? null) : shown[index].column.attribute
  }
  function onDrop(e: DragEvent): void {
    e.preventDefault()
    if (dragging && dropBefore !== undefined && onColumnsChange) onColumnsChange(moveColumn(columns, dragging, dropBefore))
    dragging = null
    dropBefore = undefined
  }
  function onDragEnd(): void {
    dragging = null
    dropBefore = undefined
  }

  const sortOf = (attribute: string): SortDirection | null => {
    const s = sorts[0]
    return s && s.attribute === attribute ? s.direction : null
  }
  function sortColumn(attribute: string, direction: SortDirection): void {
    menuOpen = null
    onSortsChange?.(sortBy(sorts, attribute, direction))
  }
  function hideColumn(attribute: string): void {
    menuOpen = null
    onColumnsChange?.(toggleColumn(columns, attribute, false))
  }
  function filterBy(attribute: string): void {
    menuOpen = null
    onFilterBy?.(attribute)
  }

  async function loadMore(): Promise<void> {
    await onLoadMore?.()
  }
</script>

{#snippet headerMenu(attribute: RecordAttribute, hideable: boolean)}
  <Popover.Content align="start" class="w-48 gap-0 p-1" data-testid="records-column-menu">
    {#if onSortsChange}
      <button type="button" class={MENU_ITEM} onclick={() => sortColumn(attribute.id, 'asc')} data-testid="records-sort-asc">
        <ArrowUp class="size-3.5 text-muted-foreground" aria-hidden="true" />{m.records_sort_asc()}
      </button>
      <button type="button" class={MENU_ITEM} onclick={() => sortColumn(attribute.id, 'desc')} data-testid="records-sort-desc">
        <ArrowDown class="size-3.5 text-muted-foreground" aria-hidden="true" />{m.records_sort_desc()}
      </button>
    {/if}
    {#if onFilterBy}
      <button type="button" class={MENU_ITEM} onclick={() => filterBy(attribute.id)} data-testid="records-filter-by">
        <ListFilter class="size-3.5 text-muted-foreground" aria-hidden="true" />{m.records_filter_by()}
      </button>
    {/if}
    {#if hideable && onColumnsChange}
      <div class="my-1 h-px bg-border" role="separator"></div>
      <button type="button" class={MENU_ITEM} onclick={() => hideColumn(attribute.id)} data-testid="records-hide-column">
        <EyeOff class="size-3.5 text-muted-foreground" aria-hidden="true" />{m.records_hide_column()}
      </button>
    {/if}
  </Popover.Content>
{/snippet}

{#snippet sortMark(attribute: string)}
  {#if sortOf(attribute) === 'asc'}
    <ArrowUp class="size-3 text-foreground" aria-label={m.records_sorted_asc()} />
  {:else if sortOf(attribute) === 'desc'}
    <ArrowDown class="size-3 text-foreground" aria-label={m.records_sorted_desc()} />
  {/if}
{/snippet}

<div class="relative flex min-h-0 flex-col" data-testid="records-table">
  {#if editError}
    <p class="mb-2 rounded-md border border-destructive/30 px-3 py-2 text-sm text-destructive" role="alert" data-testid="records-edit-error">
      {editError}
    </p>
  {/if}
  <div
    bind:this={grid}
    class={cn('relative max-h-[calc(100dvh-15rem)] min-h-0 overflow-auto rounded-lg border border-border bg-card focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none', className)}
    role="grid"
    tabindex="0"
    aria-label={label}
    aria-rowcount={rows.length + 1}
    aria-colcount={shown.length + 1}
    aria-activedescendant={at ? cellId(at.row, at.col) : undefined}
    aria-busy={loading}
    {onkeydown}
    data-testid="records-grid"
  >
    <table class="table-fixed border-separate border-spacing-0 text-sm" style:width="{tableWidth}px" role="presentation">
      <colgroup>
        <col style:width="{TITLE_WIDTH}px" />
        {#each shown as s (s.column.attribute)}<col style:width="{widthOf(s.column)}px" />{/each}
      </colgroup>
      <thead>
        <tr aria-rowindex={1}>
          <th
            role="columnheader"
            scope="col"
            class="sticky top-0 left-0 z-30 h-8 border-r border-b border-border bg-card px-2 text-left text-xs font-medium text-muted-foreground"
          >
            <div class="flex items-center gap-2">
              <input
                type="checkbox"
                class="size-3.5 accent-[var(--primary)]"
                checked={allSelected}
                indeterminate={someSelected}
                onchange={toggleAll}
                aria-label={m.records_select_all()}
                data-testid="records-select-all"
              />
              {#if titleAttr && (onSortsChange || onFilterBy)}
                <Popover.Root open={menuOpen !== null && 'title' in menuOpen} onOpenChange={(o) => (menuOpen = o ? { title: true } : null)}>
                  <Popover.Trigger
                    class="flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-1 py-0.5 hover:bg-muted hover:text-foreground"
                    aria-label={m.records_column_menu({ column: titleLabel })}
                  >
                    <TypeIcon type={titleAttr.type} />
                    <span class="truncate">{titleLabel}</span>
                    {@render sortMark(titleAttr.id)}
                  </Popover.Trigger>
                  {@render headerMenu(titleAttr, false)}
                </Popover.Root>
              {:else}
                <span class="truncate px-1">{titleLabel}</span>
              {/if}
            </div>
          </th>
          {#each shown as s, i (s.column.attribute)}
            <th
              role="columnheader"
              scope="col"
              class={[
                'group/th sticky top-0 z-20 h-8 border-r border-b border-border bg-card p-0 text-left text-xs font-medium text-muted-foreground',
                dragging === s.column.attribute ? 'opacity-50' : '',
                dropBefore === s.column.attribute ? 'shadow-[inset_2px_0_0_var(--ring)]' : '',
                dropBefore === null && i === shown.length - 1 ? 'shadow-[inset_-2px_0_0_var(--ring)]' : '',
              ]}
              draggable={Boolean(onColumnsChange) && !resizing}
              ondragstart={(e) => onDragStart(e, s.column.attribute)}
              ondragover={(e) => onDragOver(e, i)}
              ondrop={onDrop}
              ondragend={onDragEnd}
              aria-sort={sortOf(s.attribute.id) === 'asc' ? 'ascending' : sortOf(s.attribute.id) === 'desc' ? 'descending' : undefined}
              data-testid="records-column-header"
              data-attribute={s.attribute.id}
            >
              <Popover.Root open={menuIs(s.attribute.id)} onOpenChange={(o) => (menuOpen = o ? { attribute: s.attribute.id } : null)}>
                <Popover.Trigger
                  class={[
                    'flex h-8 w-full min-w-0 items-center gap-1.5 px-2.5 hover:bg-muted/60 hover:text-foreground',
                    s.attribute.type === 'number' || s.attribute.type === 'currency' ? 'justify-end' : '',
                  ]}
                  aria-label={m.records_column_menu({ column: s.attribute.title })}
                >
                  <TypeIcon type={s.attribute.type} />
                  <span class="truncate">{s.attribute.title}</span>
                  {@render sortMark(s.attribute.id)}
                </Popover.Trigger>
                {@render headerMenu(s.attribute, true)}
              </Popover.Root>
              {#if onColumnsChange}
                <button
                  type="button"
                  class="absolute top-0 -right-1 z-10 h-full w-2 cursor-col-resize touch-none opacity-0 group-hover/th:opacity-100 hover:bg-ring/30 focus-visible:bg-ring/40 focus-visible:opacity-100 focus-visible:outline-none"
                  aria-label={m.records_resize_column({ column: s.attribute.title })}
                  onpointerdown={(e) => startResize(e, s.column)}
                  onpointermove={moveResize}
                  onpointerup={endResize}
                  onpointercancel={endResize}
                  onkeydown={(e) => resizeByKey(e, s.column)}
                  data-testid="records-resize-handle"
                ></button>
              {/if}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each rows as row, r (row.id)}
          {@const isSelected = selectedSet.has(row.id)}
          <tr
            aria-rowindex={r + 2}
            aria-selected={isSelected}
            class={['group/row', isSelected ? 'bg-muted/60' : 'hover:bg-muted/35']}
            data-testid="records-row"
            data-id={row.id}
          >
            <td
              id={cellId(r, 0)}
              role="rowheader"
              class={[
                'sticky left-0 z-10 h-9 border-r border-b border-border px-2',
                isSelected ? 'bg-muted' : 'bg-card group-hover/row:bg-muted',
                at?.row === r && at?.col === 0 ? 'outline-2 -outline-offset-2 outline-ring' : '',
              ]}
              onclick={() => (at = { row: r, col: 0 })}
            >
              <div class="flex min-w-0 items-center gap-2">
                <input
                  type="checkbox"
                  class={[
                    'size-3.5 shrink-0 accent-[var(--primary)]',
                    isSelected || selected.length ? '' : 'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100',
                  ]}
                  checked={isSelected}
                  onchange={() => toggleRow(row.id)}
                  onclick={(e) => e.stopPropagation()}
                  aria-label={m.records_select_row({ title: row.title })}
                  data-testid="records-select-row"
                />
                <UserAvatar name={row.title} image={row.image ?? null} size="xs" testid="records-row-avatar" />
                <button
                  type="button"
                  tabindex="-1"
                  class="min-w-0 truncate text-left font-medium text-foreground hover:underline"
                  onclick={(e) => {
                    e.stopPropagation()
                    onOpen(row.id)
                  }}
                  data-testid="records-open"
                >
                  {row.title}{#if row.subtitle}<span class="ml-1.5 font-normal text-muted-foreground">{row.subtitle}</span>{/if}
                </button>
              </div>
            </td>
            {#each shown as s, c (s.column.attribute)}
              {@const value = row.values[s.attribute.id]}
              <td
                id={cellId(r, c + 1)}
                role="gridcell"
                class={[
                  'h-9 max-w-0 cursor-default overflow-hidden border-r border-b border-border px-2.5',
                  at?.row === r && at?.col === c + 1 ? 'outline-2 -outline-offset-2 outline-ring' : '',
                ]}
                aria-readonly={!editable(s.attribute)}
                aria-label={valueText(s.attribute, value) ? undefined : `${s.attribute.title}: ${m.records_no_value()}`}
                onclick={() => onCellClick(r, c + 1)}
                ondblclick={() => startEdit(r, c + 1)}
                data-testid="records-cell"
                data-attribute={s.attribute.id}
              >
                <ValueDisplay attribute={s.attribute} {value} />
              </td>
            {/each}
          </tr>
        {/each}
        {#if loading}
          {#each { length: rows.length ? 2 : 6 } as _, i (i)}
            <tr data-testid="records-loading-row">
              <td class="sticky left-0 z-10 h-9 border-r border-b border-border bg-card px-2">
                <div class="flex items-center gap-2">
                  <span class="size-3.5"></span><span class="size-5 animate-pulse rounded-md bg-muted"></span>
                  <span class="h-3 w-28 animate-pulse rounded bg-muted"></span>
                </div>
              </td>
              {#each shown as s (s.column.attribute)}
                <td class="h-9 border-r border-b border-border px-2.5"><span class="block h-3 w-2/3 animate-pulse rounded bg-muted"></span></td>
              {/each}
            </tr>
          {/each}
        {/if}
      </tbody>
    </table>
    {#if !loading && rows.length === 0}
      <div class="sticky left-0 flex w-full max-w-[min(100%,40rem)] flex-col items-start gap-1 px-4 py-10 text-sm text-muted-foreground" data-testid="records-empty">
        {#if empty}{@render empty()}{:else}{m.records_empty()}{/if}
      </div>
    {/if}
    {#if hasMore && !loading}
      <div class="sticky left-0 px-2 py-2">
        <Button
          variant="outline"
          onclick={loadMore}
          data-testid="records-load-more">{m.records_load_more()}</Button
        >
      </div>
    {/if}
    {#if loading && rows.length > 0}
      <span class="sr-only" role="status"><Loader class="size-3 animate-spin" aria-hidden="true" />{m.records_loading()}</span>
    {/if}
  </div>

  {#if selected.length > 0}
    <div
      class="pointer-events-none sticky bottom-3 z-40 mt-3 flex justify-center"
      data-testid="records-bulk-bar"
    >
      <div
        class="pointer-events-auto flex items-center gap-1 rounded-full bg-primary py-1 pr-1 pl-3.5 text-sm text-primary-foreground shadow-lg"
        role="toolbar"
        aria-label={m.records_selected_count({ count: selected.length })}
      >
        <span class="pr-2 tabular-nums" data-testid="records-selected-count">{m.records_selected_count({ count: selected.length })}</span>
        {#if bulkActions}{@render bulkActions(selected)}{/if}
        <Button
          variant="ghost"
          size="icon"
          class="hover:bg-primary-foreground/15 hover:text-primary-foreground"
          onclick={() => (selected = [])}
          aria-label={m.records_clear_selection()}
          data-testid="records-clear-selection"
        >
          <X class="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  {/if}
</div>

{#if editing}
  {@const edit = editing}
  {@const row = rows.find((r) => r.id === edit.row)}
  {#if row}
    <EditPopover
      anchor={edit.anchor}
      attribute={edit.attribute}
      value={row.values[edit.attribute.id]}
      {searchMembers}
      {searchRecords}
      oncommit={(value) => commit(row.id, edit.attribute, value)}
      onclose={() => void endEdit()}
    />
  {/if}
{/if}
