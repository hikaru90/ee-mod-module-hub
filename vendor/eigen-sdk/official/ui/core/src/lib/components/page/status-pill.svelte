<script lang="ts">
  import { Badge } from '../ui/badge'
  /** The one status pill: a dot plus a short label (Active / Not active / Connected …). "On" is the green success token. */
  let { label, on }: { label: string; on: boolean } = $props()
</script>

<!-- The one status chip: a Badge (outline) with the status dot. -->
<Badge variant="outline" dot={on ? 'on' : 'off'} class={on ? '' : 'text-muted-foreground'} data-testid="module-status">{label}</Badge>
