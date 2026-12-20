<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import CopyIcon from '@lucide/svelte/icons/copy'
  import { Button } from '../ui/button'
  import { m } from '../../paraglide/messages.js'

  /** Copies one value to the clipboard; the icon confirms for two seconds. */
  let { value, label, testid }: { value: string; label: string; testid?: string } = $props()
  let copied = $state(false)

  async function copy() {
    await navigator.clipboard.writeText(value)
    copied = true
    setTimeout(() => (copied = false), 2000)
  }
</script>

<Button
  variant="ghost"
  size="icon-xs"
  class="shrink-0 text-muted-foreground"
  onclick={() => void copy()}
  aria-label={copied ? m.email_copied() : label}
  title={copied ? m.email_copied() : label}
  data-testid={testid}
>
  {#if copied}<Check class="size-3.5" />{:else}<CopyIcon class="size-3.5" />{/if}
</Button>
