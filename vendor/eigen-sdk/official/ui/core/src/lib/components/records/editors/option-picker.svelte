<script lang="ts">
  import type { PickerOption } from '../types'
  import Check from '@lucide/svelte/icons/check'
  import SearchIcon from '@lucide/svelte/icons/search'
  import Loader from '@lucide/svelte/icons/loader'
  import { onMount } from 'svelte'
  import UserAvatar from '../../user-avatar.svelte'
  import { m } from '../../../paraglide/messages.js'
  import { TONE } from '../format'

  /**
   * A searchable list to pick one or more of: select options and status stages (a fixed list, `options`)
   * or members and records (`search`, asked as one types). Keyboard: ↑/↓ move, Enter picks, Esc closes.
   * One pick (`multiple` false) reports and closes; with `multiple` every toggle reports at once and the
   * list stays open, like Attio's multi-select.
   */
  let {
    options = null,
    search = null,
    selected,
    multiple,
    avatars = null,
    label,
    onchange,
    onclose,
  }: {
    options?: PickerOption[] | null
    search?: ((query: string) => Promise<PickerOption[]>) | null
    /** What is picked now (shown checked even when a search does not return it). */
    selected: PickerOption[]
    multiple: boolean
    /** Draw pictures: round for members, square for records. */
    avatars?: 'round' | 'square' | null
    /** The field's name (the list's accessible label). */
    label: string
    onchange: (picked: PickerOption[]) => void
    onclose: () => void
  } = $props()

  // svelte-ignore state_referenced_locally
  if (!options === !search) throw new Error('OptionPicker takes either options or search')

  let query = $state('')
  // svelte-ignore state_referenced_locally
  let picked = $state<PickerOption[]>([...selected])
  let found = $state<PickerOption[]>([])
  let busy = $state(false)
  let failed = $state<string | null>(null)
  let active = $state(0)
  let asked = 0
  const uid = $props.id()
  const listId = `records-picker-${uid}`

  const shown = $derived.by(() => {
    if (options) {
      const q = query.trim().toLocaleLowerCase()
      return q ? options.filter((o) => o.title.toLocaleLowerCase().includes(q)) : options
    }
    // Searched: what is picked first (unless the query hides it), then the results.
    const q = query.trim().toLocaleLowerCase()
    const pinned = picked.filter((p) => !q || p.title.toLocaleLowerCase().includes(q))
    return [...pinned, ...found.filter((f) => !pinned.some((p) => p.id === f.id))]
  })
  const isPicked = (id: string) => picked.some((p) => p.id === id)

  async function ask(q: string): Promise<void> {
    if (!search) return
    const mine = ++asked
    busy = true
    failed = null
    try {
      const result = await search(q)
      if (mine === asked) found = result
    } catch (err) {
      if (mine === asked) failed = err instanceof Error ? err.message : String(err)
    } finally {
      if (mine === asked) busy = false
    }
  }

  onMount(() => {
    void ask('')
  })

  function oninput(e: Event & { currentTarget: HTMLInputElement }): void {
    query = e.currentTarget.value
    active = 0
    void ask(query)
  }

  function toggle(option: PickerOption): void {
    if (multiple) {
      picked = isPicked(option.id) ? picked.filter((p) => p.id !== option.id) : [...picked, option]
      onchange(picked)
      return
    }
    picked = [option]
    onchange(picked)
    onclose()
  }

  function clear(): void {
    picked = []
    onchange(picked)
    if (!multiple) onclose()
  }

  function onkeydown(e: KeyboardEvent): void {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      active = Math.min(shown.length - 1, active + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      active = Math.max(0, active - 1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const option = shown[active]
      if (option) toggle(option)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      onclose()
    }
  }
</script>

<div class="flex w-64 flex-col" data-testid="records-picker">
  <div class="flex items-center gap-2 border-b border-border p-2">
    <div class="relative min-w-0 flex-1">
    <SearchIcon class="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
    <!-- svelte-ignore a11y_autofocus -->
    <input
      class="surface-rim h-8 w-full min-w-0 rounded-md bg-card pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      placeholder={m.records_search()}
      value={query}
      {oninput}
      {onkeydown}
      autofocus
      role="combobox"
      aria-expanded="true"
      aria-controls={listId}
      aria-activedescendant={shown[active] ? `${listId}-${shown[active].id}` : undefined}
      aria-label={label}
      data-testid="records-picker-search"
    />
    </div>
    {#if busy}<Loader class="size-3.5 animate-spin text-muted-foreground" aria-label={m.records_loading()} />{/if}
  </div>
  <ul id={listId} class="max-h-64 overflow-y-auto py-1" role="listbox" aria-label={label} aria-multiselectable={multiple}>
    {#each shown as option, i (option.id)}
      <!-- The search field holds the keyboard (combobox): ↑/↓ and Enter pick; a click picks too. -->
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <li
        id="{listId}-{option.id}"
        role="option"
        aria-selected={isPicked(option.id)}
        class={[
          'mx-1 flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm',
          i === active ? 'bg-muted' : '',
        ]}
        onpointermove={() => (active = i)}
        onpointerdown={(e) => e.preventDefault()}
        onclick={() => toggle(option)}
        data-testid="records-picker-option"
        data-id={option.id}
      >
        {#if option.color}
          <span class="size-2 shrink-0 rounded-full" style:background-color={TONE[option.color]} aria-hidden="true"></span>
        {:else if avatars}
          <UserAvatar name={option.title} image={option.image ?? null} size="xs" round={avatars === 'round'} testid="records-picker-avatar" />
        {/if}
        <span class="min-w-0 flex-1 truncate">{option.title}</span>
        {#if isPicked(option.id)}<Check class="size-3.5 shrink-0" aria-hidden="true" />{/if}
      </li>
    {:else}
      {#if !busy}
        <li class="px-3 py-2 text-sm text-muted-foreground" role="presentation">{failed ?? m.records_no_matches()}</li>
      {/if}
    {/each}
  </ul>
  {#if picked.length > 0}
    <div class="border-t border-border p-1">
      <button
        type="button"
        class="w-full rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
        onclick={clear}
        data-testid="records-picker-clear">{m.records_clear()}</button
      >
    </div>
  {/if}
</div>
