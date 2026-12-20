<script lang="ts">
  import { Button } from '../../ui/button'
  import { m } from '../../../paraglide/messages.js'
  import type { RecordAttribute, RecordValue, Ref, SearchMembers, SearchRecords } from '../types'
  import OptionPicker from './option-picker.svelte'
  import type { PickerOption } from '../types'

  /**
   * The editor of one value, for its type (shared by the table's cells and the record page's fields;
   * the caller places it, usually in EditPopover). Text-like fields commit on Enter and when focus
   * leaves, Esc drops the change; pickers commit each pick. `oncommit` gets the new value of the
   * attribute's type (./types.ts ValueOf), `onclose` ends the edit.
   */
  let {
    attribute,
    value,
    searchMembers = null,
    searchRecords = null,
    oncommit,
    onclose,
  }: {
    attribute: RecordAttribute
    value: RecordValue | undefined
    searchMembers?: SearchMembers | null
    searchRecords?: SearchRecords | null
    oncommit: (value: RecordValue) => void
    onclose: () => void
  } = $props()

  // svelte-ignore state_referenced_locally
  if (attribute.readonly || attribute.type === 'ai') throw new Error(`records: ${attribute.slug} is read-only and has no editor`)

  const textLike = $derived(['text', 'email', 'phone', 'url', 'number', 'currency', 'date'].includes(attribute.type))
  let draft = $state(initialDraft())
  let invalid = $state(false)
  let finished = false
  let field = $state<HTMLInputElement | HTMLTextAreaElement | null>(null)

  /** Commits a typed change that is still open (the popover closes by a click elsewhere). */
  export function flush(): void {
    if (finished || !textLike || !field) return
    finished = commitText(field)
  }

  function initialDraft(): string {
    if (value === undefined || value === null) return ''
    if (attribute.type === 'date') return attribute.config.withTime ? String(value).slice(0, 16) : String(value).slice(0, 10)
    return typeof value === 'number' || typeof value === 'string' ? String(value) : ''
  }

  /** The typed text as the attribute's value, or undefined when it is not one. */
  function parse(text: string, input: HTMLInputElement | HTMLTextAreaElement): RecordValue | undefined {
    const t = text.trim()
    if (attribute.type === 'number' || attribute.type === 'currency') {
      if (t === '') return null
      // One decimal comma (de) reads as a point; spaces and apostrophes group digits.
      const normal = t.replace(/[\s'’]/g, '').replace(/^(-?\d+),(\d+)$/, '$1.$2').replace(/,/g, '')
      const n = Number(normal)
      return Number.isFinite(n) ? n : undefined
    }
    if (t === '') return null
    if (input instanceof HTMLInputElement && !input.checkValidity()) return undefined
    if (attribute.type === 'date') return attribute.config.withTime ? new Date(t).toISOString() : t
    return attribute.type === 'text' && attribute.config.multiline ? text : t
  }

  function commitText(input: HTMLInputElement | HTMLTextAreaElement): boolean {
    const next = parse(draft, input)
    if (next === undefined) {
      invalid = true
      return false
    }
    invalid = false
    if (next !== (value ?? null)) oncommit(next)
    return true
  }

  function onkeydown(e: KeyboardEvent & { currentTarget: HTMLInputElement | HTMLTextAreaElement }): void {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      finished = true
      onclose()
    } else if (e.key === 'Enter' && !(e.currentTarget instanceof HTMLTextAreaElement && e.shiftKey)) {
      e.preventDefault()
      if (commitText(e.currentTarget)) {
        finished = true
        onclose()
      }
    }
  }

  function onblur(e: FocusEvent & { currentTarget: HTMLInputElement | HTMLTextAreaElement }): void {
    if (finished) return
    finished = commitText(e.currentTarget)
  }

  const inputType = $derived(
    attribute.type === 'email'
      ? 'email'
      : attribute.type === 'url'
        ? 'url'
        : attribute.type === 'phone'
          ? 'tel'
          : attribute.type === 'date'
            ? attribute.config.withTime
              ? 'datetime-local'
              : 'date'
            : 'text',
  )

  const pickerOptions = $derived.by((): PickerOption[] | null => {
    if (attribute.type === 'select') return attribute.config.options.map((o) => ({ id: o.id, title: o.title, color: o.color }))
    if (attribute.type === 'status') return attribute.config.stages.map((s) => ({ id: s.id, title: s.title, color: s.color }))
    return null
  })
  const pickedNow = $derived.by((): PickerOption[] => {
    if (attribute.type === 'select') return pickerOptions!.filter((o) => Array.isArray(value) && (value as string[]).includes(o.id))
    if (attribute.type === 'status') return pickerOptions!.filter((o) => o.id === value)
    if (attribute.type === 'member' || attribute.type === 'record') return Array.isArray(value) ? (value as Ref[]).map((r) => ({ ...r })) : []
    return []
  })

  const searchOf = $derived.by(() => {
    if (attribute.type === 'member') {
      if (!searchMembers) throw new Error(`records: ${attribute.slug} (member) is editable only with searchMembers`)
      const s = searchMembers
      return (q: string) => s(q)
    }
    if (attribute.type === 'record') {
      if (!searchRecords) throw new Error(`records: ${attribute.slug} (record) is editable only with searchRecords`)
      const s = searchRecords
      const a = attribute
      return (q: string) => s(a, q)
    }
    return null
  })

  function picked(options: PickerOption[]): void {
    switch (attribute.type) {
      case 'select':
        oncommit(options.map((o) => o.id))
        break
      case 'status':
        oncommit(options[0]?.id ?? null)
        break
      case 'member':
      case 'record':
        oncommit(options.map((o) => ({ id: o.id, title: o.title, image: o.image ?? null })))
        break
    }
  }
</script>

{#if attribute.type === 'checkbox'}
  <label class="flex items-center gap-2 p-2.5 text-sm">
    <input
      type="checkbox"
      checked={value === true}
      onchange={(e) => {
        oncommit(e.currentTarget.checked)
        onclose()
      }}
    />
    {attribute.title}
  </label>
{:else if textLike}
  <div class="flex w-72 flex-col gap-1.5 p-1.5" data-testid="records-text-editor">
    {#if attribute.type === 'text' && attribute.config.multiline}
      <!-- svelte-ignore a11y_autofocus -->
      <textarea
        bind:this={field}
        class="min-h-24 w-full resize-y rounded-md bg-transparent px-2 py-1.5 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
        bind:value={draft}
        {onkeydown}
        {onblur}
        autofocus
        aria-label={attribute.title}
        aria-invalid={invalid}
      ></textarea>
    {:else}
      <!-- svelte-ignore a11y_autofocus -->
      <input
        bind:this={field}
        class={[
          'h-8 w-full rounded-md bg-transparent px-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring',
          attribute.type === 'number' || attribute.type === 'currency' ? 'text-right tabular-nums' : '',
        ]}
        type={inputType}
        inputmode={attribute.type === 'number' || attribute.type === 'currency' ? 'decimal' : undefined}
        bind:value={draft}
        {onkeydown}
        {onblur}
        autofocus
        aria-label={attribute.title}
        aria-invalid={invalid}
        data-testid="records-editor-input"
      />
    {/if}
    {#if invalid}
      <p class="px-2 text-xs text-destructive" role="alert">{m.records_invalid_value({ attribute: attribute.title })}</p>
    {/if}
    {#if attribute.type === 'date' && draft}
      <Button
        variant="ghost"
        size="xs"
        class="self-start text-muted-foreground"
        onpointerdown={(e) => e.preventDefault()}
        onclick={() => {
          finished = true
          oncommit(null)
          onclose()
        }}>{m.records_clear()}</Button
      >
    {/if}
  </div>
{:else if attribute.type === 'select'}
  <OptionPicker options={pickerOptions} selected={pickedNow} multiple={attribute.config.multiple === true} label={attribute.title} onchange={picked} {onclose} />
{:else if attribute.type === 'status'}
  <OptionPicker options={pickerOptions} selected={pickedNow} multiple={false} label={attribute.title} onchange={picked} {onclose} />
{:else if attribute.type === 'member' || attribute.type === 'record'}
  <OptionPicker
    search={searchOf}
    selected={pickedNow}
    multiple={attribute.config.multiple === true}
    avatars={attribute.type === 'member' ? 'round' : 'square'}
    label={attribute.title}
    onchange={picked}
    {onclose}
  />
{/if}
