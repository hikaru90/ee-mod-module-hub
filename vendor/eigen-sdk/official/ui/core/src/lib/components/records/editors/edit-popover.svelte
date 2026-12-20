<script lang="ts">
  import * as Popover from '../../ui/popover'
  import type { RecordAttribute, RecordValue, SearchMembers, SearchRecords } from '../types'
  import ValueEditor from './value-editor.svelte'

  /**
   * The editor of one value, floating over the thing being edited (a table cell, a field of the record
   * page): it opens on top of `anchor`, so the cell seems to turn into its editor, as in Attio. A click
   * elsewhere keeps what was typed; Esc drops it. `onclose` runs once the edit ends, whichever way.
   */
  let {
    anchor,
    attribute,
    value,
    searchMembers = null,
    searchRecords = null,
    oncommit,
    onclose,
  }: {
    anchor: HTMLElement
    attribute: RecordAttribute
    value: RecordValue | undefined
    searchMembers?: SearchMembers | null
    searchRecords?: SearchRecords | null
    oncommit: (value: RecordValue) => void
    onclose: () => void
  } = $props()

  let editor = $state<ValueEditor | null>(null)
  const overlay = $derived(-anchor.getBoundingClientRect().height)
  const picker = $derived(['select', 'status', 'member', 'record'].includes(attribute.type))
</script>

<Popover.Root
  open={true}
  onOpenChange={(open) => {
    if (open) return
    editor?.flush()
    onclose()
  }}
>
  <Popover.Content
    customAnchor={anchor}
    side="bottom"
    align="start"
    sideOffset={picker ? 2 : overlay}
    class="w-auto gap-0 rounded-lg p-0 text-sm"
    onCloseAutoFocus={(e) => e.preventDefault()}
    data-testid="records-edit-popover"
  >
    <ValueEditor bind:this={editor} {attribute} {value} {searchMembers} {searchRecords} {oncommit} {onclose} />
  </Popover.Content>
</Popover.Root>
