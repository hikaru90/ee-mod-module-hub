<script lang="ts">
  import SearchIcon from '@lucide/svelte/icons/search'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { Input } from '../input'
  import { cn } from '../../../utils.js'

  /**
   * The one search field (owner 2026-12-21): the magnifier inside a card-filled field on the
   * buttons' lit rim (surface-rim) and corners (rounded-md). Every page/dialog search uses it,
   * so they all look alike; width and placement come from `class` / `containerClass`.
   */
  let {
    ref = $bindable(null),
    value = $bindable(),
    class: className,
    containerClass,
    ...restProps
  }: Omit<HTMLInputAttributes, 'type' | 'value' | 'files'> & {
    ref?: HTMLInputElement | null
    value?: string | null
    /** Classes for the wrapper (width, flex, basis). */
    containerClass?: string
  } = $props()
</script>

<div class={cn('relative min-w-0', containerClass)}>
  <SearchIcon
    class="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground"
    strokeWidth={1.75}
    aria-hidden="true"
  />
  <Input
    bind:ref
    bind:value
    type="search"
    dictation={false}
    class={cn('surface-rim border-0 bg-card pl-9 focus-visible:ring-2 dark:bg-card', className)}
    {...restProps}
  />
</div>
