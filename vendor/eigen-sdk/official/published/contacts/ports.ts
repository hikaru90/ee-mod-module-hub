// Published by the contacts module (plan/phase-module-repos.md R5): the types of its ports. Imports
// nothing; the SDK carries a byte copy in contracts/sdk/official/published/contacts/ (published.spec).

/**
 * `contacts.vocabulary`: the names a person's dictation may contain (Contribute be1ad246: names
 * were misheard) — the contacts this person added and the ones shared with the whole team, the most
 * recently touched first: each contact's name and organisation. Read by the core's transcription
 * prompt (src/lib/server/llm/stt-vocabulary.ts); never logged, never stored. Looked up at call time;
 * `port_unavailable` while contacts is not loaded or switched off (then no contact names are offered).
 */
export type ContactVocabularyEntry = { name: string; organisation: string | null }

export type ContactsVocabulary = {
  /** At most `limit` contacts this person added or the team shares, most recently updated first. */
  namesFor(userId: string, limit: number): Promise<ContactVocabularyEntry[]>
}

// ── appended (CRM C5, plan/phase-crm.md §6): `contacts.sync` ─────────────────────────────────────

/**
 * `contacts.sync`: the contacts shared with the whole team (`shared` = true), for the CRM's two-way
 * sync of identity fields (name, organisation, title, and the email / phone / LinkedIn channels).
 * Only team-shared contacts are ever read or written here: a private contact, or one shared with
 * some people only, does not exist for this port (privacy: CRM records are company-wide). Read by the
 * CRM's background sync; never logged. `port_unavailable` while contacts is not loaded or switched off.
 */
export type ContactsSyncChannelType = 'email' | 'phone' | 'linkedin' | 'website' | 'other'

export type ContactsSyncEntry = {
  id: string
  name: string
  organisation: string | null
  title: string | null
  /** Every channel, in the contact's order; email values trimmed and lower-cased. */
  channels: Array<{ type: ContactsSyncChannelType; value: string }>
  /** ISO 8601, the contact's `updated_at` (any change to the contact moves it). */
  updatedAt: string
}

/** Where a `changedSince` read stopped: the last entry's `updatedAt` and `id`. */
export type ContactsSyncCursor = { updatedAt: string; id: string }

/** The identity fields the CRM may write. A channel type given replaces all of that type's channels; types not given stay. */
export type ContactsSyncPatch = {
  name?: string
  organisation?: string | null
  title?: string | null
  channels?: { email?: string[]; phone?: string[]; linkedin?: string[] }
}

export type ContactsSync = {
  /**
   * Team-shared contacts changed after `cursor` (by `updated_at`, then `id`), oldest first, at most
   * `limit` (1–500). `null` = from the start. Only contacts last changed at least 5 seconds ago are
   * answered (`updated_at` is the app's clock: a write committing late must not land behind a cursor
   * that moved on); a newer change comes on a later read.
   */
  changedSince(cursor: ContactsSyncCursor | null, limit: number): Promise<ContactsSyncEntry[]>
  /** These contacts as they are now; an id that is gone or no longer team-shared is left out. At most 500 ids. */
  get(ids: string[]): Promise<ContactsSyncEntry[]>
  /**
   * Writes the patch to a team-shared contact through the contacts service (its validation and limits),
   * recorded as made by the CRM (`service:crm`), and answers the contact as it is afterwards. A patch
   * that changes nothing writes nothing (updatedAt stays). Throws `ContactsSyncNotFound` (name
   * `ContactsSyncNotFound`) when the contact is gone or no longer team-shared; a validation error
   * (too long, bad value) throws as the service throws it.
   */
  updateIdentity(id: string, patch: ContactsSyncPatch): Promise<ContactsSyncEntry>
}
