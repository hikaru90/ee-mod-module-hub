<script lang="ts" module>
  // In a .ts file so a plain TypeScript import (the SDK's UI kit) reaches it; re-exported for Svelte importers.
  import { isEmail as isEmailAddress, type EmailGuest as Guest, type GuestSuggestion as Suggestion } from './email-guest'
  export type EmailGuest = Guest
  export const isEmail = isEmailAddress
  /** A colleague who can be invited. */
  export type PickablePerson = { id: string; name: string; email?: string | null; image?: string | null }
  export type GuestSuggestion = Suggestion
</script>

<script lang="ts">
  import { computeCommandScore } from 'bits-ui'
  import Mail from '@lucide/svelte/icons/mail'
  import UserPlus from '@lucide/svelte/icons/user-plus'
  import X from '@lucide/svelte/icons/x'
  import { Badge } from '../ui/badge'
  import { Button } from '../ui/button'
  import * as Command from '../ui/command'
  import * as Field from '../ui/field'
  import * as Popover from '../ui/popover'
  import UserAvatar from '../user-avatar.svelte'
  import { m } from '../../paraglide/messages.js'

  /**
   * "Who" of the shared event form (Calls' New call, the Calendar's New event), from shadcn-svelte's
   * parts (owner 2026-12-19: one combo box for colleagues and contacts; the standard library, not
   * hand-built): a Popover + Command combobox — type a name or an address and pick colleagues
   * (`people`, ticked in place), the contacts and people you mailed with (`suggest`, when given), or
   * "Invite <address>" for anyone new. Picks are Badges under the field (colleagues with their
   * picture, guests outside with a mail mark; a malformed address is red). `fieldNames` renders the
   * picks as hidden inputs for a natively posted form (the calendar's ?/save).
   */
  let {
    people,
    emails = $bindable([]),
    memberIds = $bindable([]),
    idPrefix,
    hint,
    label,
    suggest,
    fieldNames,
  }: {
    people: readonly PickablePerson[]
    emails?: EmailGuest[]
    memberIds?: string[]
    /** Element ids and test ids start with it (`new-call`, `event`). */
    idPrefix: string
    /** Under the field: what guests outside get. */
    hint?: string
    /** The field's label (default "Guests"). */
    label?: string
    /** Contacts and people mailed with, for what was typed (e.g. email.recipient_suggest through the page). */
    suggest?: (query: string) => Promise<GuestSuggestion[]>
    fieldNames?: { member: string; email: string; emailName: string }
  } = $props()

  let open = $state(false)
  let search = $state('')
  let found = $state<GuestSuggestion[]>([])
  let timer: ReturnType<typeof setTimeout> | null = null
  let asked = 0
  const DEBOUNCE_MS = 150

  const picked = $derived(memberIds.map((id) => people.find((p) => p.id === id)).filter((p): p is PickablePerson => !!p))
  const typed = $derived(search.trim().toLowerCase())
  const contacts = $derived.by(() => {
    const taken = new Set([
      ...emails.map((g) => g.email.toLowerCase()),
      ...people.map((p) => p.email?.toLowerCase()).filter(Boolean),
    ])
    return found.filter((s) => s.source !== 'member' && !taken.has(s.address.toLowerCase()))
  })
  /** A whole address typed that is nobody listed: invite it as typed. */
  const fresh = $derived(
    isEmail(typed) &&
      !emails.some((g) => g.email === typed) &&
      !contacts.some((s) => s.address.toLowerCase() === typed) &&
      !people.some((p) => p.email?.toLowerCase() === typed)
      ? typed
      : null,
  )
  const SOURCE: Record<GuestSuggestion['source'], () => string> = {
    member: m.email_inbox_recipient_member,
    contact: m.email_inbox_recipient_contact,
    history: m.email_inbox_recipient_history,
  }
  /** Items match on what a person reads (name, address), never on their internal value. */
  const filter = (value: string, query: string, keywords?: string[]) =>
    computeCommandScore(keywords && keywords.length > 0 ? keywords.join(' ') : value, query)

  /** Move what was typed into the list: addresses separated by commas, semicolons or spaces. */
  export function commit() {
    const parts = search
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
    if (parts.length === 0) return
    addEmails(parts.map((email) => ({ email, name: null })))
    search = ''
    found = []
  }

  function addEmails(next: EmailGuest[]) {
    const known = new Set(emails.map((g) => g.email))
    emails = [...emails, ...next.filter((g) => !known.has(g.email))]
  }

  function toggleMember(id: string) {
    memberIds = memberIds.includes(id) ? memberIds.filter((x) => x !== id) : [...memberIds, id]
    search = ''
  }

  function addGuest(guest: EmailGuest) {
    addEmails([guest])
    search = ''
    found = []
  }

  function ask(query: string) {
    if (timer) clearTimeout(timer)
    const ticket = ++asked
    if (!suggest || query.trim().length < 2) {
      found = []
      return
    }
    timer = setTimeout(async () => {
      try {
        const answer = await suggest(query.trim())
        if (ticket === asked) found = answer
      } catch (err) {
        // The colleagues still show; the contacts' search failing is reported, not hidden.
        console.error('guest picker: contacts search failed', err)
        if (ticket === asked) found = []
      }
    }, DEBOUNCE_MS)
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === ',' || e.key === ';') {
      e.preventDefault()
      commit()
    }
  }

  const removeEmail = (email: string) => (emails = emails.filter((g) => g.email !== email))
</script>

<Field.Field data-testid="{idPrefix}-who">
  <Field.Label for="{idPrefix}-guests">{label ?? m.event_people_label()}</Field.Label>
  <Popover.Root bind:open>
    <Popover.Trigger>
      {#snippet child({ props })}
        <Button
          {...props}
          id="{idPrefix}-guests"
          variant="outline"
          class="w-full justify-start font-normal text-muted-foreground"
          data-testid="{idPrefix}-guests-input"
        >
          <UserPlus aria-hidden="true" />
          {m.event_people_placeholder()}
        </Button>
      {/snippet}
    </Popover.Trigger>
    <!-- z-[70]: above the Dialog (z-[60]) the form usually sits in. -->
    <Popover.Content align="start" class="z-[70] w-(--bits-popover-anchor-width) min-w-72 p-0" data-testid="{idPrefix}-guests-list">
      <Command.Root {filter}>
        <Command.Input
          bind:value={search}
          placeholder={m.event_people_placeholder()}
          oninput={() => ask(search)}
          {onkeydown}
        />
        <Command.List>
          <Command.Empty>{m.event_people_none()}</Command.Empty>
          {#if people.length > 0}
            <Command.Group heading={m.event_people_colleagues()}>
              {#each people as p (p.id)}
                <Command.Item
                  value="member:{p.id}"
                  keywords={[p.name, p.email ?? '']}
                  data-checked={memberIds.includes(p.id)}
                  onSelect={() => toggleMember(p.id)}
                  data-testid="{idPrefix}-guests-option"
                  data-kind="member"
                >
                  <UserAvatar name={p.name} image={p.image ?? null} size="xs" />
                  <span class="truncate">{p.name}</span>
                </Command.Item>
              {/each}
            </Command.Group>
          {/if}
          {#if contacts.length > 0}
            <Command.Group heading={m.event_people_contacts()}>
              {#each contacts as s (s.address)}
                <Command.Item
                  value="contact:{s.address}"
                  keywords={[s.name ?? '', s.address]}
                  onSelect={() => addGuest({ email: s.address.toLowerCase(), name: s.name })}
                  data-testid="{idPrefix}-guests-option"
                  data-kind="contact"
                >
                  <Mail aria-hidden="true" />
                  <span class="min-w-0 truncate">{s.name ?? s.address}{#if s.name}<span class="text-muted-foreground"> · {s.address}</span>{/if}</span>
                  <span class="ml-auto shrink-0 text-muted-foreground">{SOURCE[s.source]()}</span>
                </Command.Item>
              {/each}
            </Command.Group>
          {/if}
          {#if fresh}
            <Command.Group>
              <Command.Item
                value="new:{fresh}"
                keywords={[fresh]}
                onSelect={() => addGuest({ email: fresh, name: null })}
                data-testid="{idPrefix}-guests-option"
                data-kind="new"
              >
                <UserPlus aria-hidden="true" />
                {m.event_people_invite({ email: fresh })}
              </Command.Item>
            </Command.Group>
          {/if}
        </Command.List>
      </Command.Root>
    </Popover.Content>
  </Popover.Root>
  {#if picked.length + emails.length > 0}
    <div class="flex flex-wrap gap-1.5" data-testid="{idPrefix}-guests-picked">
      {#each picked as p (p.id)}
        <Badge variant="secondary" class="gap-1 pl-0.5" data-testid="{idPrefix}-person-chip" data-member={p.id}>
          <UserAvatar name={p.name} image={p.image ?? null} size="xs" />
          {p.name}
          <button type="button" class="opacity-60 hover:opacity-100" aria-label={m.calls_form_remove({ email: p.name })} onclick={() => toggleMember(p.id)}
            ><X class="size-3" /></button
          >
        </Badge>
      {/each}
      {#each emails as g (g.email)}
        <Badge
          variant={isEmail(g.email) ? 'secondary' : 'destructive'}
          class="gap-1"
          title={g.name ? g.email : undefined}
          data-testid="{idPrefix}-guest"
          data-email={g.email}
          data-valid={isEmail(g.email) ? 'true' : 'false'}
        >
          <Mail class="size-3 opacity-60" aria-hidden="true" />
          {g.name ?? g.email}
          <button type="button" class="opacity-60 hover:opacity-100" aria-label={m.calls_form_remove({ email: g.email })} onclick={() => removeEmail(g.email)}
            ><X class="size-3" /></button
          >
          {#if fieldNames}
            <input type="hidden" name={fieldNames.email} value={g.email} />
            <input type="hidden" name={fieldNames.emailName} value={g.name ?? ''} />
          {/if}
        </Badge>
      {/each}
    </div>
  {/if}
  {#if hint}<Field.Description>{hint}</Field.Description>{/if}
</Field.Field>

{#if fieldNames}
  {#each memberIds as id (id)}<input type="hidden" name={fieldNames.member} value={id} />{/each}
{/if}
