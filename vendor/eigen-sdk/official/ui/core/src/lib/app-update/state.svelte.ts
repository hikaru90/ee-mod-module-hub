import type { CheckUpdated } from './detect'
import { updated } from '$app/state'
import { ChangeFeed } from '../svelte/change-feed'

/**
 * The app-wide stale-build state (src/lib/app-update/detect.ts). `detected`:
 * a lazy load failed and the server runs a newer build — the root layout's
 * banner says "reload". `inline`: how many inline update notices are on the
 * page; while one is showing, the banner stays away so the person reads the
 * sentence once.
 *
 * One keeper for the tab: module islands reach this same keeper as client service `app.update`
 * (plan/phase-module-releases.md §13), so an island's "this build is stale" is the core's and the
 * core's banner sees it. Every change notifies `changes` (the islands' bridges listen).
 */
export class AppUpdate {
  #state = $state({ detected: false, inline: 0 })
  readonly changes = new ChangeFeed()

  get detected(): boolean {
    return this.#state.detected
  }
  set detected(value: boolean) {
    this.#state.detected = value
    this.changes.notify()
  }
  get inline(): number {
    return this.#state.inline
  }
  set inline(value: number) {
    this.#state.inline = value
    this.changes.notify()
  }
  /** SvelteKit's `updated.current`: the server runs a newer build than this tab's. */
  get buildUpdated(): boolean {
    return updated.current
  }
  /** SvelteKit's check: `/_app/version.json` against this tab's build (`kit.version`). False in dev. */
  check(): Promise<boolean> {
    return updated.check()
  }
  /** A full page load: fresh HTML and the new build's chunks. A browser affordance, not a company action. */
  reload(): void {
    location.reload()
  }
}

export const appUpdate = new AppUpdate()

/** SvelteKit's check: `/_app/version.json` against this tab's build (`kit.version`). False in dev. */
export const checkUpdated: CheckUpdated = () => appUpdate.check()

/** A full page load: fresh HTML and the new build's chunks. A browser affordance, not a company action. */
export function reloadPage(): void {
  appUpdate.reload()
}
