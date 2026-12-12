<script lang="ts">
  import { m } from '../../paraglide/messages.js'

  /** A DNS record's / domain's verification state in plain words. */
  let { status }: { status: string } = $props()
  const LABEL: Record<string, () => string> = {
    SUCCESS: m.email_dns_status_success,
    PENDING: m.email_dns_status_pending,
    NOT_STARTED: m.email_dns_status_not_started,
    FAILED: m.email_status_failed,
    TEMPORARY_FAILURE: m.email_dns_status_temporary_failure,
  }
  const tone = $derived(
    status === 'SUCCESS'
      ? 'border-primary/40 text-foreground'
      : status === 'FAILED'
        ? 'border-destructive/30 text-destructive'
        : 'border-border text-muted-foreground',
  )
</script>

<span
  class="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium {tone}"
  data-testid="dns-status"
  ><span
    class="size-1.5 rounded-full {status === 'SUCCESS'
      ? 'bg-primary'
      : status === 'FAILED'
        ? 'bg-destructive'
        : 'bg-muted-foreground/40'}"
  ></span>{LABEL[status]?.() ?? status}</span
>
