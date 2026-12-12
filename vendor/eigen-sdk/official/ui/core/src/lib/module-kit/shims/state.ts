/**
 * `$app/state` inside a module island: `page` from the island's props (reactive: the props are
 * `$state`). Supported: page (url, params, data, form, status, error, route, state), and `updated`
 * (the core's value, through the `app.update` client service: §13).
 */
import { coreAppUpdate } from './bridges/app-update'
import { island, islandHost, islandProps, shallow } from './island.svelte'

export const page = {
  get url() {
    return new URL(islandProps().url, window.location.origin)
  },
  get params() {
    return islandProps().params
  },
  /** As SvelteKit: the core's layout data (IslandHostApi.coreData, taken on hydrate and every update), then the module's. */
  get data() {
    return { ...island.coreData, ...islandProps().data }
  },
  get form() {
    return islandProps().form
  },
  get status() {
    return islandProps().status
  },
  get error() {
    return null
  },
  get route() {
    return { id: null }
  },
  /**
   * The core's page.state (§13 shallow routing), re-read after this island's replaceState/pushState
   * and after every update from the core (`island.props`): navigation, invalidation, and Back/Forward,
   * which may restore another history entry's state without a navigation (the page host syncs on popstate).
   */
  get state() {
    void shallow.tick
    void island.props
    return islandHost().pageState()
  },
}

/** SvelteKit's `updated` as the core sees it: the core's keeper answers (`app.update`). */
export const updated = {
  get current(): boolean {
    return coreAppUpdate().buildUpdated
  },
  check: (): Promise<boolean> => coreAppUpdate().check(),
}
