<script lang="ts">
  import LoaderCircle from '@lucide/svelte/icons/loader-circle'
  import ErrorNotice from '../error-notice.svelte'
  import {
    formatEur,
    registryPhone,
    type DomainSearchResult,
    type PurchaseConflict,
    type PurchaseResponse,
  } from '../../domains/contract'
  import { countries } from '../../domains/countries'
  import type { RegistrantDefaults } from '../../domains/registrant-defaults'
  import { shownErrorOf, type ShownError } from '../../errors/agent-report'
  import { m } from '../../paraglide/messages.js'

  /**
   * Buying a domain (plan/managed-domains.md, the Domain act a): search a name
   * → the available names with their yearly price → the registrant (the
   * company, prefilled with what os knows) → a confirmation that names the
   * price, the yearly renewal and that a registration can't be refunded → buy.
   * The same component on Settings › Domains. The browser only ever talks to
   * os (/api/domains/*); the control plane's token stays on the server.
   */
  let {
    registrant,
    onbought,
  }: {
    registrant: RegistrantDefaults
    /** The purchase was accepted (202): the control plane charges and registers from here. */
    onbought: (detail: PurchaseResponse & { priceCents: number }) => void
  } = $props()

  type Stage = 'search' | 'registrant' | 'confirm'
  let stage = $state<Stage>('search')
  let query = $state('')
  let searching = $state(false)
  let results = $state<DomainSearchResult[] | null>(null)
  let chosen = $state<DomainSearchResult | null>(null)
  let error = $state<ShownError | null>(null)
  /** The price changed while confirming: a question at the new price, not an error. */
  let priceNotice = $state<string | null>(null)
  let buying = $state(false)

  // The prefill is taken once: the person's edits are theirs.
  // svelte-ignore state_referenced_locally
  const start = registrant
  let firstName = $state(start.firstName)
  let lastName = $state(start.lastName)
  let organization = $state(start.organization)
  let email = $state(start.email)
  let callingCode = $state('+')
  let phone = $state('')
  let addressLine1 = $state('')
  let addressLine2 = $state('')
  let city = $state('')
  let postalCode = $state('')
  let countryCode = $state('')
  let region = $state('')

  const COUNTRIES = countries()
  const price = $derived(chosen?.priceCents != null ? formatEur(chosen.priceCents) : '')

  /** The server's { error, agent }, or what the page saw when it sent none. */
  async function readError(
    res: Response,
    fallback: (params: { status: number }) => string,
  ): Promise<ShownError> {
    const body: unknown = await res.json().catch(() => null)
    return shownErrorOf(body) ?? { error: fallback({ status: res.status }), agent: null }
  }

  /** A failure the browser itself saw (no server report). */
  const seen = (err: unknown): ShownError => ({
    error: err instanceof Error ? err.message : String(err),
    agent: null,
  })

  async function search(): Promise<void> {
    if (searching) return
    searching = true
    error = null
    priceNotice = null
    try {
      const res = await fetch(`/api/domains/search?q=${encodeURIComponent(query.trim())}`)
      if (!res.ok) {
        results = null
        error = await readError(res, m.domains_search_failed)
        return
      }
      const body = (await res.json()) as { results?: DomainSearchResult[] }
      if (!Array.isArray(body.results)) throw new Error(m.domains_search_no_results())
      results = body.results
    } catch (err) {
      results = null
      error = seen(err)
    } finally {
      searching = false
    }
  }

  function choose(r: DomainSearchResult): void {
    chosen = r
    error = null
    priceNotice = null
    stage = 'registrant'
  }

  function toConfirm(): void {
    error = null
    priceNotice = null
    stage = 'confirm'
  }

  async function buy(): Promise<void> {
    if (buying || !chosen || chosen.priceCents == null) return
    buying = true
    error = null
    priceNotice = null
    try {
      const res = await fetch('/api/domains/purchases', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: chosen.name,
          acceptedPriceCents: chosen.priceCents,
          registrant: {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            organization: organization.trim(),
            email: email.trim(),
            phone: registryPhone(callingCode, phone),
            addressLine1: addressLine1.trim(),
            ...(addressLine2.trim() ? { addressLine2: addressLine2.trim() } : {}),
            city: city.trim(),
            postalCode: postalCode.trim(),
            countryCode,
            ...(region.trim() ? { state: region.trim() } : {}),
          },
        }),
      })
      if (res.status === 409) {
        // Branch on the reason field, never on the words.
        const raw: unknown = await res.json().catch(() => null)
        const conflict = raw as PurchaseConflict | null
        if (conflict?.reason === 'price_changed' && conflict.priceCents != null) {
          // Ask again at the new price: the confirmation now names it.
          chosen = { ...chosen, priceCents: conflict.priceCents }
          stage = 'confirm'
          priceNotice = m.domains_price_changed({
            name: chosen.name,
            price: formatEur(conflict.priceCents),
          })
          return
        }
        const refused = shownErrorOf(raw) ?? {
          error: m.domains_buy_conflict(),
          agent: null,
        }
        if (conflict?.reason !== 'taken') {
          error = refused
          return
        }
        // Taken meanwhile: back to fresh results.
        stage = 'search'
        chosen = null
        await search()
        error = refused
        return
      }
      if (res.status !== 202) {
        error = await readError(res, m.domains_buy_failed)
        return
      }
      const body = (await res.json()) as PurchaseResponse
      onbought({ ...body, priceCents: chosen.priceCents })
    } catch (err) {
      error = seen(err)
    } finally {
      buying = false
    }
  }

  const inputClass =
    'focus:border-foreground mt-1 h-10 w-full border-0 border-b border-foreground/25 bg-transparent px-1 text-base text-foreground outline-none disabled:opacity-50'
  const primary =
    'h-11 bg-primary px-8 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50'
  const quiet = 'text-xs text-muted-foreground hover:text-foreground'
</script>

<div class="w-full text-left" data-testid="domain-buy">
  {#if stage === 'search'}
    <form
      class="flex items-end gap-3"
      onsubmit={(e) => {
        e.preventDefault()
        void search()
      }}
    >
      <label class="flex-1 text-xs text-muted-foreground">
        {m.domains_name_you_want()}
        <input
          bind:value={query}
          type="text"
          required
          autocomplete="off"
          spellcheck="false"
          placeholder="yourcompany"
          class={inputClass}
          disabled={searching}
        />
      </label>
      <button type="submit" class={primary} disabled={searching}>
        {#if searching}<LoaderCircle
            class="mx-auto size-4 animate-spin"
            strokeWidth={1.75}
          />{:else}{m.domains_search()}{/if}
      </button>
    </form>
    {#if results}
      {#if results.length === 0}
        <p class="mt-6 text-sm text-muted-foreground" role="status">
          {m.domains_no_endings()}
        </p>
      {:else}
        <ul class="mt-6 divide-y divide-border border-y border-border" data-testid="domain-results">
          {#each results as r (r.name)}
            <li class="flex items-center justify-between gap-4 py-3">
              <span class="min-w-0 truncate text-sm font-medium">{r.name}</span>
              {#if r.available && r.priceCents != null}
                <span class="flex items-center gap-4">
                  <span class="text-sm tabular-nums text-muted-foreground"
                    >{m.domains_per_year({ price: formatEur(r.priceCents) })}</span
                  >
                  <button
                    type="button"
                    class="text-sm font-medium underline-offset-4 hover:underline"
                    aria-label={m.domains_choose_name({ name: r.name })}
                    onclick={() => choose(r)}
                  >
                    {m.domains_choose()}
                  </button>
                </span>
              {:else}
                <span class="text-sm text-muted-foreground"
                  >{r.available ? m.domains_not_offered() : m.domains_taken()}</span
                >
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    {/if}
  {:else if stage === 'registrant' && chosen}
    <p class="text-sm">
      <span class="font-medium">{chosen.name}</span>
      {m.domains_registrant_intro()}
    </p>
    <form
      class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2"
      data-testid="domain-registrant"
      onsubmit={(e) => {
        e.preventDefault()
        toConfirm()
      }}
    >
      <label class="text-xs text-muted-foreground">
        {m.domains_first_name()}
        <input bind:value={firstName} required autocomplete="given-name" class={inputClass} />
      </label>
      <label class="text-xs text-muted-foreground">
        {m.domains_last_name()}
        <input bind:value={lastName} required autocomplete="family-name" class={inputClass} />
      </label>
      <label class="text-xs text-muted-foreground sm:col-span-2">
        {m.domains_company()}
        <input bind:value={organization} required autocomplete="organization" class={inputClass} />
      </label>
      <label class="text-xs text-muted-foreground sm:col-span-2">
        {m.wish_area_email()}
        <input bind:value={email} type="email" required autocomplete="email" class={inputClass} />
      </label>
      <label class="text-xs text-muted-foreground">
        {m.domains_phone_country_code()}
        <input
          bind:value={callingCode}
          required
          inputmode="tel"
          pattern={'\\+?[0-9]{1,3}'}
          placeholder="+49"
          class={inputClass}
        />
      </label>
      <label class="text-xs text-muted-foreground">
        {m.domains_phone_number()}
        <input
          bind:value={phone}
          type="tel"
          required
          autocomplete="tel-national"
          placeholder="30 1234567"
          class={inputClass}
        />
      </label>
      <label class="text-xs text-muted-foreground sm:col-span-2">
        {m.domains_street()}
        <input bind:value={addressLine1} required autocomplete="address-line1" class={inputClass} />
      </label>
      <label class="text-xs text-muted-foreground sm:col-span-2">
        {m.domains_address_line2()}
        <input bind:value={addressLine2} autocomplete="address-line2" class={inputClass} />
      </label>
      <label class="text-xs text-muted-foreground">
        {m.domains_postal_code()}
        <input bind:value={postalCode} required autocomplete="postal-code" class={inputClass} />
      </label>
      <label class="text-xs text-muted-foreground">
        {m.domains_city()}
        <input bind:value={city} required autocomplete="address-level2" class={inputClass} />
      </label>
      <label class="text-xs text-muted-foreground">
        {m.domains_country()}
        <select bind:value={countryCode} required class={inputClass}>
          <option value="" disabled>{m.domains_choose_placeholder()}</option>
          {#each COUNTRIES as c (c.code)}
            <option value={c.code}>{c.name}</option>
          {/each}
        </select>
      </label>
      <label class="text-xs text-muted-foreground">
        {m.domains_region()}
        <input bind:value={region} autocomplete="address-level1" class={inputClass} />
      </label>
      <div class="flex items-center justify-between gap-4 sm:col-span-2">
        <button type="button" class={quiet} onclick={() => (stage = 'search')}
          >{m.domains_another_name()}</button
        >
        <button type="submit" class={primary}>{m.member_welcome_continue()}</button>
      </div>
    </form>
  {:else if stage === 'confirm' && chosen}
    <div data-testid="domain-confirm">
      <p class="text-base">
        <span class="font-medium">{chosen.name}</span>
        {m.domains_costs_per_year({ price })}
      </p>
      <ul class="mt-4 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
        <li>{m.domains_charged_now({ price })}</li>
        <li>{m.domains_renews_yearly({ price })}</li>
        <li>{m.domains_no_refund()}</li>
        <li>{m.domains_registered_to({ organization: organization.trim() })}</li>
      </ul>
      <div class="mt-8 flex items-center justify-between gap-4">
        <button
          type="button"
          class={quiet}
          disabled={buying}
          onclick={() => (stage = 'registrant')}
        >
          {m.domains_change_details()}
        </button>
        <button type="button" class={primary} disabled={buying} onclick={() => void buy()}>
          {#if buying}<LoaderCircle
              class="mx-auto size-4 animate-spin"
              strokeWidth={1.75}
            />{:else}{m.domains_buy_for({ price })}{/if}
        </button>
      </div>
    </div>
  {/if}
  {#if priceNotice}
    <p class="mt-4 text-sm leading-relaxed" role="status" data-testid="domain-price-changed">
      {priceNotice}
    </p>
  {/if}
  {#if error}
    <ErrorNotice
      class="mt-4 leading-relaxed"
      error={error.error}
      agent={error.agent}
      attempted={stage === 'search'
        ? m.domains_attempted_search()
        : m.domains_attempted_buy({ name: chosen?.name ?? '' })}
    />
  {/if}
</div>
