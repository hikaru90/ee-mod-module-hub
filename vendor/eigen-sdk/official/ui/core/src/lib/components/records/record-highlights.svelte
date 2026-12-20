<script lang="ts">
  import { m } from '../../paraglide/messages.js'
  import ValueDisplay from './editors/value-display.svelte'
  import { valueText } from './format'
  import type { RecordAttribute, RecordRow } from './types'

  /**
   * The computed system attributes of a record (last interaction, connection strength, who knows them
   * best) as one compact, read-only strip, like Attio's highlights. Observations only: what happened,
   * never a judgement about anyone.
   */
  let { record, attributes }: { record: RecordRow; attributes: RecordAttribute[] } = $props()
</script>

{#if attributes.length}
  <dl
    class="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] overflow-hidden rounded-lg border border-border bg-card"
    aria-label={m.records_highlights()}
    data-testid="record-highlights"
  >
    {#each attributes as attribute (attribute.id)}
      {@const value = record.values[attribute.id]}
      <div class="-mr-px -mb-px flex min-w-0 flex-col gap-1 border-r border-b border-border px-3.5 py-2.5" data-testid="record-highlight" data-attribute={attribute.id}>
        <dt class="truncate text-xs text-muted-foreground">{attribute.title}</dt>
        <dd class="min-w-0 text-sm font-medium text-foreground">
          {#if valueText(attribute, value)}
            <ValueDisplay {attribute} {value} />
          {:else}
            <span class="font-normal text-muted-foreground" aria-label={m.records_no_value()}>—</span>
          {/if}
        </dd>
      </div>
    {/each}
  </dl>
{/if}
