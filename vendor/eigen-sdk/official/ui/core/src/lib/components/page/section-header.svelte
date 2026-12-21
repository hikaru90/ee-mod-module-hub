<script lang="ts">
  import type { Snippet } from 'svelte'
  import { Heading, Text } from '../ui/typography'

  /**
   * The heading of one tab's content under a PageHeader (h2): one style for
   * every area, optional one-line description and actions on the right.
   * `info` sits right after the title (an InfoPopover "?").
   */
  let {
    title,
    description,
    actions,
    info,
    testid,
  }: { title: string; description?: string | null; actions?: Snippet; info?: Snippet; testid?: string } = $props()
</script>

<div class="mt-8 flex min-w-0 flex-wrap items-center justify-between gap-3" data-testid={testid}>
  <div class="flex min-w-0 flex-col gap-0.5">
    <Heading level={2}>{title}{#if info}{@render info()}{/if}</Heading>
    {#if description}<Text as="p" tone="muted">{description}</Text>{/if}
  </div>
  {#if actions}<div class="flex shrink-0 items-center gap-2">{@render actions()}</div>{/if}
</div>
