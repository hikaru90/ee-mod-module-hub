<script lang="ts">
  import type { DnsRecord } from '../../core-modules/email/platform/dns'
  import CopyButton from './copy-button.svelte'
  import DnsStatus from './dns-status.svelte'
  import { m } from '../../paraglide/messages.js'

  /**
   * A mail domain's DNS records with copy buttons and per-record status — the
   * one records view (Email › Domains › <domain>, the onboarding's Domain act,
   * Settings › Domains).
   */
  let { domain, records }: { domain: string; records: DnsRecord[] } = $props()

  const PURPOSE: Record<string, (domain: string) => string> = {
    dkim: () => m.email_dns_purpose_dkim(),
    mail_from_mx: () => m.email_dns_purpose_mail_from_mx(),
    spf: () => m.email_dns_purpose_spf(),
    dmarc: () => m.email_dns_purpose_dmarc(),
    inbound_mx: (d) => m.email_dns_purpose_inbound_mx({ domain: d }),
  }
  const purpose = (p: string) => PURPOSE[p]!(domain)
  const hasCname = $derived(records.some((r) => r.type === 'CNAME'))
</script>

<div class="overflow-x-auto rounded-lg border border-border">
  <table class="w-full min-w-[44rem] text-left text-sm" data-testid="dns-records">
    <thead class="border-b border-border text-xs text-muted-foreground">
      <tr>
        <th class="px-4 py-2.5 font-medium">{m.email_dns_type()}</th>
        <th class="px-4 py-2.5 font-medium">{m.email_dns_host()}</th>
        <th class="px-4 py-2.5 font-medium">{m.email_dns_value()}</th>
        <th class="px-4 py-2.5 font-medium">{m.email_dns_priority()}</th>
        <th class="px-4 py-2.5 font-medium">{m.contribute_status_label()}</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-border align-top">
      {#each records as r (`${r.purpose}:${r.name}`)}
        <tr data-testid={`dns-record-${r.purpose}`}>
          <td class="px-4 py-3 font-mono text-xs">{r.type}</td>
          <td class="px-4 py-3">
            <div class="flex items-start gap-1">
              <code class="font-mono text-xs break-all">{r.host}</code>
              <CopyButton value={r.host} label={m.email_dns_copy_host({ purpose: r.purpose })} />
            </div>
            <p class="mt-1 text-xs text-muted-foreground">{r.name}</p>
          </td>
          <td class="px-4 py-3">
            {#if r.value === null}
              <p class="text-xs text-muted-foreground" data-testid="dns-value">
                {m.email_dns_public_key()}
              </p>
            {:else}
              <div class="flex items-start gap-1">
                <code class="max-w-[28rem] font-mono text-xs break-all" data-testid="dns-value"
                  >{r.value}</code
                >
                <CopyButton value={r.value} label={m.email_dns_copy_value({ purpose: r.purpose })} />
              </div>
            {/if}
            <p class="mt-1 text-xs text-muted-foreground">{purpose(r.purpose)}</p>
          </td>
          <td class="px-4 py-3 text-xs tabular-nums">{r.priority ?? '—'}</td>
          <td class="px-4 py-3"><DnsStatus status={r.status} /></td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
{#if hasCname}
  <p class="mt-2 text-xs text-muted-foreground" data-testid="dns-cname-hint">
    {m.email_dns_cname_hint()}
  </p>
{/if}
