<script lang="ts" module>
  // In a .ts file so a plain TypeScript import (the SDK's UI kit) reaches it; re-exported for Svelte importers.
  import { isEmail as isEmailAddress, type EmailGuest as Guest } from './email-guest'
  export type EmailGuest = Guest
  export const isEmail = isEmailAddress
  /** A colleague who can be invited. */
  export type PickablePerson = { id: string; name: string; email?: string | null; image?: string | null }
</script>

<script lang="ts">
  import X from '@lucide/svelte/icons/x'
  import { Input } from '../ui/input'
  import { Label } from '../ui/label'
  import UserAvatar from '../user-avatar.svelte'
  import { m } from '../../paraglide/messages.js'

  /**
   * "Who" of the shared event form (round 12-10: the New call dialog's way of
   * picking people, used by Calls' New call and the Calendar's New event):
   * guests outside the company typed as addresses (chips), colleagues ticked
   * from a searchable list. `fieldNames` renders the picks as hidden inputs
   * for a natively posted form (the calendar's ?/save).
   */
  let {
    people,
    emails = $bindable([]),
    memberIds = $bindable([]),
    idPrefix,
    hint,
    fieldNames,
  }: {
    people: readonly PickablePerson[]
    emails?: EmailGuest[]
    memberIds?: string[]
    /** Element ids and test ids start with it (`new-call`, `event`). */
    idPrefix: string
    /** Under the address field: what guests outside get. */
    hint?: string
    fieldNames?: { member: string; email: string; emailName: string }
  } = $props()

  let draft = $state('')
  let filter = $state('')

  const candidates = $derived(
    people.filter((p) => `${p.name} ${p.email ?? ''}`.toLowerCase().includes(filter.trim().toLowerCase())),
  )

  /** Move what was typed into the list: addresses separated by commas, semicolons or spaces. */
  export function commit() {
    const parts = draft
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
    if (parts.length === 0) return
    const known = new Set(emails.map((g) => g.email))
    emails = [...emails, ...parts.filter((p) => !known.has(p)).map((email) => ({ email, name: null }))]
    draft = ''
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
      e.preventDefault()
      commit()
    } else if (e.key === 'Backspace' && draft === '' && emails.length > 0) {
      emails = emails.slice(0, -1)
    }
  }

  const remove = (email: string) => (emails = emails.filter((g) => g.email !== email))
  const toggle = (id: string) =>
    (memberIds = memberIds.includes(id) ? memberIds.filter((x) => x !== id) : [...memberIds, id])
</script>

<div class="flex flex-col gap-1.5" data-testid="{idPrefix}-who">
  <Label for="{idPrefix}-guests">{m.calls_form_guests_label()}</Label>
  <div
    class="flex flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 focus-within:ring-2 focus-within:ring-ring"
  >
    {#each emails as g (g.email)}
      <span
        class={[
          'inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs',
          isEmail(g.email) ? 'bg-foreground/[0.06]' : 'bg-destructive/10 text-destructive',
        ]}
        data-testid="{idPrefix}-guest"
        data-email={g.email}
        data-valid={isEmail(g.email) ? 'true' : 'false'}
      >
        <span class="truncate">{g.name ? `${g.name} <${g.email}>` : g.email}</span>
        <button
          type="button"
          class="opacity-60 hover:opacity-100"
          aria-label={m.calls_form_remove({ email: g.email })}
          onclick={() => remove(g.email)}><X class="size-3" /></button
        >
        {#if fieldNames}
          <input type="hidden" name={fieldNames.email} value={g.email} />
          <input type="hidden" name={fieldNames.emailName} value={g.name ?? ''} />
        {/if}
      </span>
    {/each}
    <input
      id="{idPrefix}-guests"
      type="text"
      inputmode="email"
      autocomplete="off"
      class="min-w-40 flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-muted-foreground"
      placeholder={emails.length === 0 ? 'name@customer.com, …' : ''}
      bind:value={draft}
      onkeydown={onKey}
    />
  </div>
  {#if hint}<p class="text-xs text-muted-foreground">{hint}</p>{/if}
</div>

{#if people.length > 0}
  <div class="flex flex-col gap-1.5">
    <Label for="{idPrefix}-people-filter">{m.calls_form_colleagues_label()}</Label>
    <Input dictation={false} id="{idPrefix}-people-filter" bind:value={filter} placeholder={m.calls_form_search_people()} />
    <div class="flex max-h-36 flex-col gap-0.5 overflow-y-auto rounded-md border border-border p-1.5" data-testid="{idPrefix}-people">
      {#if candidates.length === 0}<p class="p-1 text-xs text-muted-foreground">{m.calls_form_no_one_found()}</p>{/if}
      {#each candidates as p (p.id)}
        <label class="flex items-center gap-2.5 rounded-md px-1.5 py-1 text-sm hover:bg-foreground/[0.04]">
          <input
            type="checkbox"
            checked={memberIds.includes(p.id)}
            onchange={() => toggle(p.id)}
            aria-label={p.name}
            data-testid="{idPrefix}-person"
            data-email={p.email ?? ''}
          />
          <UserAvatar name={p.name} image={p.image ?? null} size="sm" />
          <span class="min-w-0 flex-1 truncate">{p.name}</span>
        </label>
      {/each}
    </div>
  </div>
{/if}
{#if fieldNames}
  <!-- Picked colleagues are posted even while the search hides them. -->
  {#each memberIds as id (id)}<input type="hidden" name={fieldNames.member} value={id} />{/each}
{/if}
