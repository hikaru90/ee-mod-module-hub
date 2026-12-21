<script lang="ts">
  import * as Item from '../ui/item'
  import Check from '@lucide/svelte/icons/check'
  import Sparkles from '@lucide/svelte/icons/sparkles'
  import X from '@lucide/svelte/icons/x'
  import { tick } from 'svelte'
  import { Button } from '../ui/button'
  import { m } from '../../paraglide/messages.js'
  import EditPopover from './editors/edit-popover.svelte'
  import ValueDisplay from './editors/value-display.svelte'
  import { valueText } from './format'
  import TypeIcon from './type-icon.svelte'
  import type { AttributeSuggestion, RecordAttribute, RecordRow, RecordValue, SearchMembers, SearchRecords } from './types'

  /**
   * A record's fields as a list (the record page's Details panel): each attribute's name and value,
   * edited in place with the table's editors. An AI-suggested value shows under its field, marked as a
   * suggestion, with Accept (`onAcceptSuggestion`: the module makes it the value) and
   * Dismiss.
   */
  let {
    record,
    attributes,
    onEdit,
    suggestions = [],
    onAcceptSuggestion,
    onDismissSuggestion,
    searchMembers = null,
    searchRecords = null,
  }: {
    record: RecordRow
    /** The fields to list, in order. */
    attributes: RecordAttribute[]
    onEdit?: (recordId: string, attributeId: string, value: RecordValue) => void | Promise<void>
    suggestions?: AttributeSuggestion[]
    onAcceptSuggestion?: (suggestion: AttributeSuggestion) => void | Promise<void>
    onDismissSuggestion?: (suggestion: AttributeSuggestion) => void | Promise<void>
    searchMembers?: SearchMembers | null
    searchRecords?: SearchRecords | null
  } = $props()

  let editing = $state<{ attribute: RecordAttribute; anchor: HTMLElement } | null>(null)
  let failed = $state<string | null>(null)

  const editable = (a: RecordAttribute) => Boolean(onEdit) && !a.readonly && a.type !== 'ai'
  const suggestionFor = (id: string) => suggestions.find((s) => s.attribute === id) ?? null

  async function guard(work: () => void | Promise<void>): Promise<void> {
    failed = null
    try {
      await work()
    } catch (err) {
      failed = err instanceof Error ? err.message : String(err)
    }
  }

  function open(e: MouseEvent, attribute: RecordAttribute): void {
    if (!editable(attribute) || !onEdit) return
    const edit = onEdit
    if (attribute.type === 'checkbox') {
      void guard(() => edit(record.id, attribute.id, record.values[attribute.id] !== true))
      return
    }
    editing = { attribute, anchor: e.currentTarget as HTMLElement }
  }
</script>

<div class="flex flex-col" data-testid="record-fields">
  {#if failed}<p class="mb-2 text-xs text-destructive" role="alert">{failed}</p>{/if}
  <dl class="flex flex-col">
    {#each attributes as attribute (attribute.id)}
      {@const value = record.values[attribute.id]}
      {@const suggestion = suggestionFor(attribute.id)}
      <div class="grid grid-cols-[8.5rem_1fr] items-start gap-2 py-0.5" data-testid="record-field" data-attribute={attribute.id}>
        <dt class="flex h-8 min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <TypeIcon type={attribute.type} />
          <span class="truncate">{attribute.title}</span>
        </dt>
        <dd class="min-w-0">
          {#if editable(attribute)}
            <Item.Root size="xs" class="min-w-0 flex-nowrap text-left">
              {#snippet child({ props })}
                <button
                  {...props}
                  type="button"
                  onclick={(e) => open(e, attribute)}
                  aria-label={m.records_edit_field({ attribute: attribute.title, value: valueText(attribute, value) || m.records_no_value() })}
                  data-testid="record-field-value"
                >
                  {#if valueText(attribute, value) || attribute.type === 'checkbox'}
                    <span class="min-w-0 flex-1"><ValueDisplay {attribute} {value} wrap /></span>
                  {:else}
                    <span class="text-muted-foreground">{m.records_set_value()}</span>
                  {/if}
                </button>
              {/snippet}
            </Item.Root>
          {:else}
            <div class="flex min-h-8 min-w-0 items-center px-2 py-1 text-sm" data-testid="record-field-value">
              {#if valueText(attribute, value) || attribute.type === 'checkbox'}
                <span class="min-w-0 flex-1"><ValueDisplay {attribute} {value} wrap /></span>
              {:else}
                <span class="text-muted-foreground" aria-label={m.records_no_value()}>—</span>
              {/if}
            </div>
          {/if}
          {#if suggestion}
            <div
              class="mt-0.5 mb-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-dashed border-border px-2 py-1.5 text-sm"
              role="group"
              aria-label={m.records_suggestion_for({ attribute: attribute.title, value: valueText(attribute, suggestion.value) })}
              data-testid="record-suggestion"
            >
              <div class="flex w-full min-w-0 items-start gap-2">
                <Sparkles class="mt-1 size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div class="min-w-0 flex-1 text-left">
                  <div class="flex justify-start"><ValueDisplay {attribute} value={suggestion.value} wrap /></div>
                  {#if suggestion.source}<p class="text-xs text-muted-foreground">{suggestion.source}</p>{/if}
                </div>
              </div>
              <div class="ml-auto flex items-center gap-1">
              {#if onAcceptSuggestion}
                {@const accept = onAcceptSuggestion}
                <Button
                  variant="ghost"
                  size="xs"
                  class="text-foreground"
                  onclick={() => guard(() => accept(suggestion))}
                  data-testid="record-suggestion-accept"
                >
                  <Check class="size-3" aria-hidden="true" />{m.records_accept()}
                </Button>
              {/if}
              {#if onDismissSuggestion}
                {@const dismiss = onDismissSuggestion}
                <Button
                  variant="ghost"
                  size="icon-xs"
                  class="text-muted-foreground"
                  onclick={() => guard(() => dismiss(suggestion))}
                  aria-label={m.records_dismiss()}
                  data-testid="record-suggestion-dismiss"
                >
                  <X class="size-3" aria-hidden="true" />
                </Button>
              {/if}
              </div>
            </div>
          {/if}
        </dd>
      </div>
    {/each}
  </dl>
</div>

{#if editing && onEdit}
  {@const edit = editing}
  {@const save = onEdit}
  <EditPopover
    anchor={edit.anchor}
    attribute={edit.attribute}
    value={record.values[edit.attribute.id]}
    {searchMembers}
    {searchRecords}
    oncommit={(value) => guard(() => save(record.id, edit.attribute.id, value))}
    onclose={async () => {
      // `edit` is an {@const}: it follows `editing`, so it reads null once the edit ends. Keep the anchor first,
      // and focus it once the popover (which traps focus) has unmounted.
      const anchor = edit.anchor
      editing = null
      await tick()
      anchor.focus()
    }}
  />
{/if}
