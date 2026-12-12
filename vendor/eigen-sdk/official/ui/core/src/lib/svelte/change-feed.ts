/**
 * An explicit change signal for a keeper whose state is Svelte `$state` (plan/phase-module-releases.md
 * §13): the keeper calls `notify()` right after it changes that state, and listeners outside its
 * Svelte runtime (a module island's bridge) subscribe. No effect watches the state: the keeper says so.
 */
export class ChangeFeed {
  #listeners = new Set<() => void>()

  subscribe(fn: () => void): () => void {
    this.#listeners.add(fn)
    return () => void this.#listeners.delete(fn)
  }

  notify(): void {
    for (const fn of [...this.#listeners]) fn()
  }
}
