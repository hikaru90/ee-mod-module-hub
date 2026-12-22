<script lang="ts">
  import type { Snippet } from 'svelte'

  /**
   * The one content width rule (docs/design-system.md › Page frame, polish P-3):
   * every area page uses the full width of the pane, 24px in from its edge
   * (`px-6`; 16px on a phone). Forms and reading text inside cap themselves,
   * left-aligned, so the left edge never moves between pages.
   *
   * The one title slot (owner, 2026-12-20): a page that opens with its header
   * (`PageHeader` / `PageTitle`, marked `data-page-head`) starts at the pane's
   * top edge — the header's own 80px row places the title. A page without one
   * keeps 24px above its first block, so nothing sits glued to the top.
   */
  let { testid, children }: { testid?: string; children: Snippet } = $props()
</script>

<!-- overflow-x-clip (owner 2026-12-22): a row wider than a phone is cut at the frame, never pans the page sideways
     (clip, unlike hidden, cannot be scrolled — not by focus, not by an anchor). -->
<div class="frame w-full min-w-0 overflow-x-clip px-4 pt-6 pb-16 sm:px-6" data-page-frame data-testid={testid}>
  {@render children()}
</div>

<style>
  .frame:has(> :global([data-page-head]:first-child)) {
    padding-top: 0;
  }
</style>
