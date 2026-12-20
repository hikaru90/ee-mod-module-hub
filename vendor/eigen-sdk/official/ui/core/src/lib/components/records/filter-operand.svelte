<script lang="ts">
  import { Button } from '../ui/button'
  import * as Popover from '../ui/popover'
  import { m } from '../../paraglide/messages.js'
  import OptionPicker from './editors/option-picker.svelte'
  import type { PickerOption } from './types'
  import { TONE } from './format'
  import { FIELD } from './styles'
  import type { FilterClause, FilterValue, RecordAttribute, Ref, SearchMembers, SearchRecords } from './types'
  import { operandKind } from './view'

  /** The operand field of one filter clause, for the attribute's type and the clause's operator. */
  let {
    attribute,
    clause,
    searchMembers = null,
    searchRecords = null,
    onchange,
  }: {
    attribute: RecordAttribute
    clause: FilterClause
    searchMembers?: SearchMembers | null
    searchRecords?: SearchRecords | null
    onchange: (value: FilterValue) => void
  } = $props()

  const kind = $derived(operandKind(attribute.type, clause.operator))
  const choices = $derived(
    attribute.type === 'select' ? attribute.config.options : attribute.type === 'status' ? attribute.config.stages : [],
  )
  const ids = $derived(Array.isArray(clause.value) ? (clause.value as unknown[]).filter((v): v is string => typeof v === 'string') : [])
  const refs = $derived(Array.isArray(clause.value) ? (clause.value as unknown[]).filter((v): v is Ref => typeof v === 'object' && v !== null) : [])
  let picking = $state(false)
  /** The number as typed (a half-typed "1," must survive until it reads as a number). */
  // svelte-ignore state_referenced_locally
  let numberText = $state(typeof clause.value === 'number' ? String(clause.value) : '')

  const search = $derived.by(() => {
    if (attribute.type === 'member') {
      if (!searchMembers) throw new Error(`records filter: ${attribute.slug} (member) needs searchMembers`)
      const s = searchMembers
      return (q: string) => s(q)
    }
    if (attribute.type === 'record') {
      if (!searchRecords) throw new Error(`records filter: ${attribute.slug} (record) needs searchRecords`)
      const s = searchRecords
      const a = attribute
      return (q: string) => s(a, q)
    }
    return null
  })

  function toggle(id: string): void {
    onchange(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])
  }

  function numberOf(text: string): FilterValue {
    const t = text.trim().replace(/^(-?\d+),(\d+)$/, '$1.$2')
    if (t === '') return null
    const n = Number(t)
    return Number.isFinite(n) ? n : null
  }
</script>

{#if kind === 'text'}
  <input
    class={FIELD}
    value={typeof clause.value === 'string' ? clause.value : ''}
    oninput={(e) => onchange(e.currentTarget.value)}
    aria-label={m.records_filter_value({ attribute: attribute.title })}
    data-testid="records-filter-value"
  />
{:else if kind === 'number'}
  <input
    class="{FIELD} text-right tabular-nums"
    inputmode="decimal"
    value={numberText}
    oninput={(e) => {
      numberText = e.currentTarget.value
      onchange(numberOf(numberText))
    }}
    aria-label={m.records_filter_value({ attribute: attribute.title })}
    data-testid="records-filter-value"
  />
{:else if kind === 'date'}
  <input
    class={FIELD}
    type="date"
    value={typeof clause.value === 'string' ? clause.value : ''}
    oninput={(e) => onchange(e.currentTarget.value)}
    aria-label={m.records_filter_value({ attribute: attribute.title })}
    data-testid="records-filter-value"
  />
{:else if kind === 'options'}
  <div class="flex flex-wrap gap-1" role="group" aria-label={m.records_filter_value({ attribute: attribute.title })}>
    {#each choices as choice (choice.id)}
      <Button
        variant={ids.includes(choice.id) ? 'secondary' : 'ghost'}
        size="xs"
        class={ids.includes(choice.id) ? '' : 'text-muted-foreground'}
        aria-pressed={ids.includes(choice.id)}
        onclick={() => toggle(choice.id)}
        data-testid="records-filter-option"
        data-id={choice.id}
      >
        <span class="size-1.5 rounded-full" style:background-color={TONE[choice.color]} aria-hidden="true"></span>{choice.title}
      </Button>
    {/each}
  </div>
{:else if kind === 'refs' && search}
  <Popover.Root bind:open={picking}>
    <Popover.Trigger class="{FIELD} flex items-center text-left" data-testid="records-filter-refs">
      <span class={['truncate', refs.length ? '' : 'text-muted-foreground']}>{refs.length ? refs.map((r) => r.title).join(', ') : m.records_choose()}</span>
    </Popover.Trigger>
    <Popover.Content align="start" class="w-auto gap-0 p-0">
      <OptionPicker
        {search}
        selected={refs.map((r): PickerOption => ({ ...r }))}
        multiple={true}
        avatars={attribute.type === 'member' ? 'round' : 'square'}
        label={attribute.title}
        onchange={(picked) => onchange(picked.map((p) => ({ id: p.id, title: p.title, image: p.image ?? null })))}
        onclose={() => (picking = false)}
      />
    </Popover.Content>
  </Popover.Root>
{/if}
