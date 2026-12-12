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
