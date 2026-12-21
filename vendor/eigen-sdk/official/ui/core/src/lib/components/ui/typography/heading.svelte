<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../../../utils.js'

  /**
   * The one heading (owner 2026-12-21, docs/design-system.md › The kit): three levels on the type scale, never a
   * hand-set size. 1 = the page title (PageTitle renders it), 2 = a section (SectionHeader renders it), 3 = a
   * card, panel, dialog or list-group title. A flex row (items-center, gap-2), so an icon, a badge or the "?"
   * beside the words sits on their centre line. `as` changes only the tag (an h2 styled as level 3 in a dialog).
   * A heading that must cut to one line wraps its words in `<span class="truncate">` (a flex row cannot cut
   * its own text).
   */
  type Level = 1 | 2 | 3
  let {
    ref = $bindable(null),
    level = 2,
    as,
    class: className,
    children,
    ...rest
  }: HTMLAttributes<HTMLHeadingElement> & {
    level?: Level
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'div' | 'span' | 'legend'
    children?: Snippet
    /** The rendered element (focus a heading after a view change). */
    ref?: HTMLElement | null
  } = $props()

  const STYLE: Record<Level, string> = { 1: 'type-title', 2: 'type-section', 3: 'type-label' }
</script>

<svelte:element
  bind:this={ref}
  this={as ?? `h${level}`}
  data-slot="heading"
  data-level={level}
  class={cn('flex min-w-0 items-center gap-2', STYLE[level], className)}
  {...rest}>{@render children?.()}</svelte:element
>
