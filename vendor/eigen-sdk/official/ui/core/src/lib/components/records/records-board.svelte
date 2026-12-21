<script lang="ts">
  import * as Item from '../ui/item'
  import { Heading } from '../ui/typography'
  import Plus from '@lucide/svelte/icons/plus'
  import { tick } from 'svelte'
  import { Button } from '../ui/button'
  import UserAvatar from '../user-avatar.svelte'
  import { m } from '../../paraglide/messages.js'
  import ValueDisplay from './editors/value-display.svelte'
  import { formatCurrency, formatNumber, TONE } from './format'
  import TypeIcon from './type-icon.svelte'
  import type { RecordAttribute, RecordRow, Stage } from './types'
  import { attributeOf } from './view'

  /**
   * The records board (plan/phase-crm.md C2), after Attio's kanban: one column per stage of a status
   * attribute, with the count and the sum of a number or currency attribute in its header; cards show
   * the title and up to three chosen fields. Drag a card to another stage (`onMove`) or within its stage
   * (`onReorder`); "Add" under a stage asks for a new record there (`onAdd`).
   *
   * Keyboard: a card is a button (Enter opens it); Shift+←/→ moves it to the stage before/after,
   * Shift+↑/↓ moves it up/down within its stage. Records with no stage get a column of their own at the
   * start, which takes no drops (a stage is chosen by moving a card out of it).
   */
  let {
    label,
    attributes,
    rows,
    statusAttribute,
    cardAttributes = [],
    sumAttribute = null,
    loading = false,
    onOpen,
    onMove,
    onReorder,
    onAdd,
  }: {
    /** The board's accessible name ("Deals"). */
    label: string
    attributes: RecordAttribute[]
    /** Records in board order (each stage keeps this order). */
    rows: RecordRow[]
    /** The status attribute whose stages are the columns. */
    statusAttribute: string
    /** Fields on each card (the first three are shown). */
    cardAttributes?: string[]
    /** A number or currency attribute summed per stage. */
    sumAttribute?: string | null
    loading?: boolean
    onOpen: (recordId: string) => void
    /** A card moved to another stage, before the card `beforeId` (null: at the end). */
    onMove: (recordId: string, stageId: string, beforeId: string | null) => void | Promise<void>
    /** A card moved within its stage, before the card `beforeId` (null: at the end). */
    onReorder?: (recordId: string, beforeId: string | null) => void | Promise<void>
    onAdd?: (stageId: string) => void
  } = $props()

  const status = $derived.by(() => {
    const a = attributeOf(attributes, statusAttribute)
    if (a.type !== 'status') throw new Error(`records board: ${a.slug} is a ${a.type} attribute, not a status`)
    return a
  })
  const fields = $derived(cardAttributes.slice(0, 3).map((id) => attributeOf(attributes, id)))
  const sum = $derived.by(() => {
    if (!sumAttribute) return null
    const a = attributeOf(attributes, sumAttribute)
    if (a.type !== 'number' && a.type !== 'currency') throw new Error(`records board: ${a.slug} is a ${a.type} attribute; only number or currency sums`)
    return a
  })

  type Column = { stage: Stage | null; cards: RecordRow[] }
  const board = $derived.by((): Column[] => {
    const byStage = new Map<string, RecordRow[]>(status.config.stages.map((s) => [s.id, []]))
    const none: RecordRow[] = []
    for (const row of rows) {
      const v = row.values[status.id]
      const list = typeof v === 'string' ? byStage.get(v) : undefined
      if (list) list.push(row)
      else none.push(row)
    }
    const cols: Column[] = status.config.stages.map((stage) => ({ stage, cards: byStage.get(stage.id) ?? [] }))
    return none.length ? [{ stage: null, cards: none }, ...cols] : cols
  })

  function total(cards: RecordRow[]): string | null {
    const a = sum
    if (!a) return null
    const n = cards.reduce((acc, r) => acc + (typeof r.values[a.id] === 'number' ? (r.values[a.id] as number) : 0), 0)
    return a.type === 'currency' ? formatCurrency(n, a.config.currency, true) : formatNumber(n)
  }

  // ── moving cards ───────────────────────────────────────────────────────────────────────────
  let dragging = $state<{ id: string; stage: string | null } | null>(null)
  /** Where a drop would land: the stage and the card it goes before (null: the end). */
  let target = $state<{ stage: string; before: string | null } | null>(null)
  let announcement = $state('')
  let boardEl = $state<HTMLDivElement | null>(null)
  const uid = $props.id()
  const hintId = `records-board-hint-${uid}`

  function stageOf(row: RecordRow): string | null {
    const v = row.values[status.id]
    return typeof v === 'string' && status.config.stages.some((s) => s.id === v) ? v : null
  }

  async function place(row: RecordRow, stage: string, before: string | null): Promise<void> {
    const from = stageOf(row)
    if (before === row.id) return
    if (from === stage) {
      if (!onReorder) return
      await onReorder(row.id, before)
    } else {
      await onMove(row.id, stage, before)
      const title = status.config.stages.find((s) => s.id === stage)?.title ?? stage
      announcement = m.records_board_moved({ title: row.title, stage: title })
    }
  }

  function onDragStart(e: DragEvent, row: RecordRow): void {
    dragging = { id: row.id, stage: stageOf(row) }
    e.dataTransfer?.setData('text/plain', row.id)
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
  }

  function onDragOver(e: DragEvent, column: Column): void {
    if (!dragging || !column.stage) return
    if (dragging.stage === column.stage.id && !onReorder) return
    e.preventDefault()
    const list = e.currentTarget as HTMLElement
    const cards = [...list.querySelectorAll<HTMLElement>('[data-card-id]')]
    const next = cards.find((el) => {
      const r = el.getBoundingClientRect()
      return e.clientY < r.top + r.height / 2
    })
    target = { stage: column.stage.id, before: next?.dataset.cardId ?? null }
  }

  async function onDrop(e: DragEvent): Promise<void> {
    e.preventDefault()
    const d = dragging
    const t = target
    dragging = null
    target = null
    if (!d || !t) return
    const row = rows.find((r) => r.id === d.id)
    if (row) await place(row, t.stage, t.before)
  }

  function onDragEnd(): void {
    dragging = null
    target = null
  }

  async function onCardKey(e: KeyboardEvent, row: RecordRow, colIndex: number, cardIndex: number): Promise<void> {
    if (!e.shiftKey) return
    const column = board[colIndex]
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const next = board[colIndex + (e.key === 'ArrowRight' ? 1 : -1)]
      if (!next?.stage) return
      e.preventDefault()
      await place(row, next.stage.id, next.cards[0]?.id ?? null)
    } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && column.stage && onReorder) {
      e.preventDefault()
      const before = e.key === 'ArrowUp' ? column.cards[cardIndex - 1] : column.cards[cardIndex + 2]
      if (e.key === 'ArrowUp' && !before) return
      if (e.key === 'ArrowDown' && cardIndex === column.cards.length - 1) return
      await place(row, column.stage.id, before?.id ?? null)
    } else return
    await tick()
    boardEl?.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(row.id)}"]`)?.focus()
  }
</script>

<div
  bind:this={boardEl}
  class="flex min-h-0 gap-3 overflow-x-auto pb-2"
  role="region"
  aria-label={label}
  aria-busy={loading}
  data-testid="records-board"
>
  {#each board as column, ci (column.stage?.id ?? '')}
    {@const stageId = column.stage?.id ?? null}
    <section
      class="flex w-68 shrink-0 flex-col rounded-xl bg-muted/45 dark:bg-muted/25"
      aria-label={column.stage?.title ?? m.records_board_no_stage()}
      data-testid="records-board-column"
      data-stage={stageId ?? ''}
    >
      <header class="flex items-center gap-2 px-3 pt-2.5 pb-2 text-xs">
        <span
          class="size-2 shrink-0 rounded-full"
          style:background-color={column.stage ? TONE[column.stage.color] : 'transparent'}
          style:box-shadow={column.stage ? undefined : 'inset 0 0 0 1px var(--muted-foreground)'}
          aria-hidden="true"
        ></span>
        <Heading level={3} class="text-foreground"><span class="truncate">{column.stage?.title ?? m.records_board_no_stage()}</span></Heading>
        <span class="text-muted-foreground tabular-nums" data-testid="records-board-count">{column.cards.length}</span>
        {#if sum}
          <span class="ml-auto truncate text-muted-foreground tabular-nums" title={sum.title} data-testid="records-board-sum">{total(column.cards)}</span>
        {/if}
      </header>
      <ul
        class="flex min-h-16 flex-1 flex-col gap-1.5 px-1.5 pb-1.5"
        ondragover={(e) => onDragOver(e, column)}
        ondrop={onDrop}
        aria-label={column.stage?.title ?? m.records_board_no_stage()}
      >
        {#each column.cards as row, i (row.id)}
          <li class="relative">
            {#if target && target.stage === stageId && target.before === row.id}
              <span class="absolute -top-1 right-1 left-1 h-0.5 rounded-full bg-ring" aria-hidden="true"></span>
            {/if}
            <Item.Root
              variant="outline"
              size="xs"
              class={[
                'flex-col flex-nowrap items-stretch gap-1.5 rounded-lg bg-card text-left shadow-xs transition-shadow [button]:hover:bg-card hover:shadow-sm',
                dragging?.id === row.id ? 'opacity-40' : '',
              ].join(' ')}
            >
            {#snippet child({ props })}
            <button
              {...props}
              type="button"
              draggable="true"
              ondragstart={(e) => onDragStart(e, row)}
              ondragend={onDragEnd}
              onclick={() => onOpen(row.id)}
              onkeydown={(e) => onCardKey(e, row, ci, i)}
              aria-describedby={hintId}
              data-card-id={row.id}
              data-testid="records-card"
            >
              <span class="flex min-w-0 items-center gap-2">
                <UserAvatar name={row.title} image={row.image ?? null} size="sm" testid="records-card-avatar" />
                <span class="type-label truncate text-foreground">{row.title}</span>
              </span>
              {#each fields as field (field.id)}
                {@const value = row.values[field.id]}
                {#if value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && value.length === 0)}
                  <span class="flex min-w-0 items-center gap-1.5 text-xs text-foreground" data-testid="records-card-field" data-attribute={field.id}>
                    <TypeIcon type={field.type} class="size-3" />
                    <span class="min-w-0 flex-1 [&_.text-right]:text-left"><ValueDisplay attribute={field} {value} /></span>
                  </span>
                {/if}
              {/each}
            </button>
            {/snippet}
            </Item.Root>
          </li>
        {/each}
        {#if target && target.stage === stageId && target.before === null}
          <li class="h-0.5 rounded-full bg-ring" aria-hidden="true"></li>
        {/if}
        {#if loading && column.cards.length === 0}
          <li class="h-16 animate-pulse rounded-lg bg-card/70" aria-hidden="true"></li>
        {/if}
      </ul>
      {#if onAdd && column.stage}
        {@const stage = column.stage}
        <div class="px-1.5 pb-2">
          <Button
            variant="ghost"
            size="xs"
            class="w-full text-muted-foreground"
            onclick={() => onAdd(stage.id)}
            aria-label={m.records_board_add_to({ stage: stage.title })}
            data-testid="records-board-add"
          >
            <Plus class="size-3" aria-hidden="true" />{m.records_board_add()}
          </Button>
        </div>
      {/if}
    </section>
  {/each}
</div>
<p id={hintId} class="sr-only">{m.records_board_hint()}</p>
<p class="sr-only" role="status" aria-live="polite" data-testid="records-board-announcement">{announcement}</p>
