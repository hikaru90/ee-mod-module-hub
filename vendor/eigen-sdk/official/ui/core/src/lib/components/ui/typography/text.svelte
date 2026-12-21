<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../../../utils.js'

  /**
   * The one text (owner 2026-12-21, docs/design-system.md › The kit): every line of words that is not a heading.
   * `size` is on the type scale (body 14px, small 12px, mono 12px; display 28px for a big figure, never words), `tone` muted for secondary words.
   * `as="p"` / `"div"` is running text (it wraps, so it stays a block — links and bold inside flow inline);
   * `as="span"` (the default) is a single line that sits in a row: inline-flex, items-center, so an icon
   * beside it shares its centre line. `truncate` cuts one line with an ellipsis.
   */
  let {
    as = 'span',
    size = 'body',
    tone = 'default',
    truncate = false,
    class: className,
    children,
    ...rest
  }: HTMLAttributes<HTMLElement> & {
    as?: 'span' | 'p' | 'div' | 'label' | 'time' | 'dt' | 'dd' | 'li'
    size?: 'body' | 'small' | 'mono' | 'display'
    tone?: 'default' | 'muted' | 'destructive' | 'success'
    truncate?: boolean
    children?: Snippet
  } = $props()

  const SIZE = { body: 'type-body', small: 'type-small', mono: 'type-mono tabular-nums', display: 'type-display' } as const
  const TONE = {
    default: '',
    muted: 'text-muted-foreground',
    destructive: 'text-destructive',
    success: 'text-success',
  } as const
  const line = $derived(as === 'span' || as === 'label' || as === 'time')
</script>

<svelte:element
  this={as}
  data-slot="text"
  class={cn(
    line ? 'inline-flex min-w-0 items-center gap-1.5' : 'block',
    SIZE[size],
    TONE[tone],
    truncate && (line ? 'block truncate' : 'truncate'),
    className,
  )}
  {...rest}>{@render children?.()}</svelte:element
>
