<script lang="ts" module>
  import { badgeVariants, type BadgeDot, type BadgeVariant } from './badge-variants'
</script>

<script lang="ts">
  import { cn, type WithElementRef } from '../../../utils.js'
  import type { HTMLAnchorAttributes } from 'svelte/elements'

  let {
    ref = $bindable(null),
    href,
    class: className,
    variant = 'default',
    dot,
    children,
    ...restProps
  }: WithElementRef<HTMLAnchorAttributes> & {
    variant?: BadgeVariant
    /** A status dot in front of the words. */
    dot?: BadgeDot
  } = $props()

  const DOT: Record<BadgeDot, string> = {
    on: 'bg-success',
    wait: 'bg-[var(--tone-coral)]',
    off: 'bg-muted-foreground/40',
    bad: 'bg-destructive',
  }
</script>

<svelte:element
  this={href ? 'a' : 'span'}
  bind:this={ref}
  data-slot="badge"
  {href}
  class={cn(badgeVariants({ variant }), className)}
  {...restProps}
>
  {#if dot}<span class="size-1.5 shrink-0 rounded-full {DOT[dot]}" aria-hidden="true" data-slot="badge-dot"></span>{/if}
  {@render children?.()}
</svelte:element>
