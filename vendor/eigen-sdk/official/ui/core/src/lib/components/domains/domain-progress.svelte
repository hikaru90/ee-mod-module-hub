<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import LoaderCircle from '@lucide/svelte/icons/loader-circle'
  import { onMount } from 'svelte'
  import ErrorNotice from '../error-notice.svelte'
  import type { BoughtDomain, DomainState } from '../../domains/contract'
  import { shownErrorOf, type ShownError } from '../../errors/agent-report'
  import { m } from '../../paraglide/messages.js'

  /**
   * A bought domain on its way (plan/managed-domains.md): paid → registered →
   * DNS and email set up → ready. It reads os's /api/domains every few seconds
   * until the domain is active or failed, and says so with explicit events.
   */
  let {
    name,
    pollMs = 5000,
    onactive,
    onfailed,
  }: {
    name: string
    pollMs?: number
    onactive?: () => void
    onfailed?: (error: string) => void
  } = $props()

  const STEPS: { state: Exclude<DomainState, 'failed'>; label: () => string }[] = [
    { state: 'charging', label: () => m.domains_step_payment() },
    { state: 'registering', label: () => m.domains_step_registration() },
    { state: 'configuring', label: () => m.domains_step_records() },
    { state: 'active', label: () => m.domains_step_ready() },
  ]
  const ORDER: Record<DomainState, number> = {
    charging: 0,
    registering: 1,
    configuring: 2,
    active: 3,
    failed: -1,
  }

  let domain = $state<BoughtDomain | null>(null)
  let error = $state<ShownError | null>(null)
  const current = $derived(domain ? ORDER[domain.state] : 0)

  onMount(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    let stopped = false
    async function poll(): Promise<void> {
      try {
        const res = await fetch('/api/domains')
        const raw: unknown = await res.json().catch(() => null)
        const body = raw as { domains?: BoughtDomain[] } | null
        if (!res.ok) {
          error = shownErrorOf(raw) ?? {
            error: m.domains_progress_read_failed({ status: res.status }),
            agent: null,
          }
          if (!stopped) timer = setTimeout(() => void poll(), pollMs)
          return
        }
        if (!Array.isArray(body?.domains))
          throw new Error(m.domains_progress_list_empty())
        const found = body.domains.find((d) => d.name === name)
        if (!found) throw new Error(m.domains_progress_not_found({ name }))
        error = null
        domain = found
        if (found.state === 'active') return onactive?.()
        if (found.state === 'failed') return onfailed?.(found.error ?? m.domains_registration_failed())
      } catch (err) {
        error = { error: err instanceof Error ? err.message : String(err), agent: null }
      }
      if (!stopped) timer = setTimeout(() => void poll(), pollMs)
    }
    void poll()
    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
    }
  })
</script>

<div class="w-full text-left" data-testid="domain-progress">
  <p class="text-base"><span class="font-medium">{name}</span></p>
  {#if domain?.state === 'failed'}
    <ErrorNotice
      class="mt-4 leading-relaxed"
      testid="domain-failed"
      error={m.domains_failed_nothing_charged({
        error: domain.error ?? m.domains_registration_failed(),
      })}
      attempted={m.domains_attempted_register_bought({ name })}
    />
  {:else}
    <ol class="mt-4 space-y-2.5" aria-label={m.domains_progress_label()}>
      {#each STEPS as step, i (step.state)}
        <li
          class="flex items-center gap-3 text-sm {i <= current
            ? 'text-foreground'
            : 'text-muted-foreground'}"
          data-testid={`domain-step-${step.state}`}
          data-done={i < current || domain?.state === 'active'}
        >
          {#if i < current || domain?.state === 'active'}
            <Check class="size-4" strokeWidth={1.75} aria-hidden="true" />
          {:else if i === current}
            <LoaderCircle class="size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          {:else}
            <span class="size-4" aria-hidden="true"></span>
          {/if}
          {step.label()}
        </li>
      {/each}
    </ol>
    <p class="mt-4 text-xs text-muted-foreground" role="status">
      {domain?.state === 'active' ? m.domains_ready({ name }) : m.domains_takes_minutes()}
    </p>
  {/if}
  {#if error}
    <ErrorNotice
      class="mt-3 leading-relaxed"
      error={error.error}
      agent={error.agent}
      attempted={m.domains_attempted_follow({ name })}
    />
  {/if}
</div>
