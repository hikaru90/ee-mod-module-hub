<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- hrefs arrive in the view model, already resolved by the module (or mailto:/tel:/external) */
  import { m } from '../../paraglide/messages.js'
  import { TONE } from './format'
  import type { RecordListEntry } from './types'

  /** The lists (pipelines) a record sits in, each with the record's stage there (the record page's Lists tab). */
  let { entries, empty }: { entries: RecordListEntry[]; empty?: string } = $props()
</script>

{#if entries.length}
  <ul class="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card" data-testid="record-lists">
    {#each entries as entry (entry.id)}
      <li class="flex items-center gap-3 px-3.5 py-2.5 text-sm" data-testid="record-list-entry">
        {#if entry.href}
          <a class="min-w-0 flex-1 truncate font-medium hover:underline" href={entry.href}>{entry.title}</a>
        {:else}
          <span class="min-w-0 flex-1 truncate font-medium">{entry.title}</span>
        {/if}
        {#if entry.stage}
          <span class="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-px text-xs">
            <span class="size-1.5 rounded-full" style:background-color={TONE[entry.stage.color]} aria-hidden="true"></span>{entry.stage.title}
          </span>
        {/if}
      </li>
    {/each}
  </ul>
{:else}
  <p class="text-sm text-muted-foreground" data-testid="record-lists-empty">{empty ?? m.records_lists_empty()}</p>
{/if}
