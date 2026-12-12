<script lang="ts">
  import type { Snippet } from 'svelte'
  import { Input } from '../ui/input'
  import { Label } from '../ui/label'
  import { Textarea } from '../ui/textarea'
  import { m } from '../../paraglide/messages.js'
  import GuestPicker, { type EmailGuest, type PickablePerson } from './guest-picker.svelte'

  /**
   * The one event form (round 12-10, Ony: "the same window for calendar and
   * calls"): who → title → when → where → (extra sections) → notes. Calls'
   * New call and the Calendar's New event both render it and fill the
   * sections that differ (whenSection, whereSection, extraSections) with their own fields. A new
   * section (e.g. a call's agenda) is one more snippet in `extraSections`, nothing here.
   * `names` gives the inputs form names when the form posts natively.
   */
  let {
    idPrefix,
    people,
    emails = $bindable([]),
    memberIds = $bindable([]),
    guestHint,
    title = $bindable(''),
    titleLabel,
    titlePlaceholder,
    titleRequired = false,
    titleMax,
    notes = $bindable(''),
    notesMax,
    names,
    who = true,
    before,
    whenSection,
    whereSection,
    extraSections,
  }: {
    idPrefix: string
    people: readonly PickablePerson[]
    emails?: EmailGuest[]
    memberIds?: string[]
    guestHint?: string
    title?: string
    titleLabel: string
    titlePlaceholder?: string
    titleRequired?: boolean
    titleMax: number
    notes?: string
    notesMax: number
    names?: { title: string; notes: string; member: string; email: string; emailName: string }
    /** false: no "who" (an occurrence of a series keeps the series' guests). */
    who?: boolean
    /** Above everything (e.g. "this event or all events"). */
    before?: Snippet
    whenSection: Snippet
    whereSection?: Snippet
    /** Further sections between where and notes. */
    extraSections?: Snippet
  } = $props()

  let picker = $state<ReturnType<typeof GuestPicker> | null>(null)
  /** Take what is still typed in the address field into the guest list (before a submit). */
  export function commitGuests() {
    picker?.commit()
  }
</script>

{@render before?.()}

{#if who}
  <section class="flex flex-col gap-4" data-testid="{idPrefix}-section-who">
    <GuestPicker
      bind:this={picker}
      {idPrefix}
      {people}
      bind:emails
      bind:memberIds
      hint={guestHint}
      fieldNames={names ? { member: names.member, email: names.email, emailName: names.emailName } : undefined}
    />
  </section>
{/if}

<div class="flex flex-col gap-1.5" data-testid="{idPrefix}-section-title">
  <Label for="{idPrefix}-title">{titleLabel}</Label>
  <Input
    id="{idPrefix}-title"
    name={names?.title}
    bind:value={title}
    placeholder={titlePlaceholder}
    required={titleRequired}
    maxlength={titleMax}
  />
</div>

<section class="flex flex-col gap-2" data-testid="{idPrefix}-section-when">{@render whenSection()}</section>

{#if whereSection}<section class="flex flex-col gap-3 border-t border-border pt-4" data-testid="{idPrefix}-section-where">
    {@render whereSection()}
  </section>{/if}

{@render extraSections?.()}

<div class="flex flex-col gap-1.5" data-testid="{idPrefix}-section-notes">
  <Label for="{idPrefix}-notes">{m.event_form_notes_label()}</Label>
  <Textarea
    id="{idPrefix}-notes"
    name={names?.notes}
    rows={3}
    maxlength={notesMax}
    placeholder={m.event_form_notes_placeholder()}
    bind:value={notes}
  />
</div>
