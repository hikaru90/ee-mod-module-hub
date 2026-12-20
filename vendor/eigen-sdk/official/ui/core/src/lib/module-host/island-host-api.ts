import type { ActionResult } from '@sveltejs/kit'
import { applyAction, deserialize } from '$app/forms'
import { goto, invalidate, invalidateAll, pushState, replaceState } from '$app/navigation'
import { page } from '$app/state'
import {
  ISLAND_HOST_GLOBAL,
  type IslandClientEntry,
  type IslandHostApi,
} from '../../../contracts/official-module'
import { clientService } from './client-services'
import { islandNavigation, type IslandNavigationApi } from './island-navigation'
import { publicEnv } from './island-public-env'

/**
 * The browser side of the page host (plan/phase-module-releases.md §9): what islands reach the
 * core router through (`window.__eigenIslandHost`). After every invalidation it re-syncs EVERY live
 * island and embed on the page (`syncAllIslands`), each reading its new props; a form post only posts and applies
 * the result to the core (the island's `enhance` invalidates after its reset, as SvelteKit's).
 */
type Sync = () => Promise<void>

export type IslandHostDeps = {
  goto: IslandHostApi['goto']
  /** The core's `invalidate` (SvelteKit's). */
  invalidate: (resource: string | URL | ((url: URL) => boolean)) => Promise<void>
  invalidateAll: () => Promise<void>
  applyAction: (result: ActionResult) => Promise<void>
  deserialize: (text: string) => ActionResult
  publicEnv: Record<string, string>
  /** The core's current page.data (island included; removed here). */
  pageData: () => Record<string, unknown>
  fetch: typeof fetch
  sync: () => Promise<void>
  /**
   * Where a form posts (§11): an embed rewrites its relative `?/<action>` posts to
   * `/_embed/<id>/<name>?/<action>` (`embedActionUrl`). Absent: the form's own action.
   */
  actionUrl?: (href: string) => string
  /** §13: shallow routing, the core's own replaceState/pushState, and its page.state. */
  shallow: Pick<IslandHostApi, 'replaceState' | 'pushState' | 'pageState'>
  /** §13: the page's navigation hub (`islandNavigation.api`). */
  navigation: IslandNavigationApi
  /** §13: the core's client services (`clientService`). */
  service: IslandHostApi['service']
}

/** The host API over explicit dependencies (the real ones in `installIslandHost`). */
export function createIslandHostApi(deps: IslandHostDeps): IslandHostApi {
  return {
    goto: (href, opts) => deps.goto(href, opts),
    invalidate: async (resource) => {
      await deps.invalidate(resource)
      await deps.sync()
    },
    invalidateAll: async () => {
      await deps.invalidateAll()
      await deps.sync()
    },
    publicEnv: deps.publicEnv,
    coreData: () => {
      const { island: _island, ...rest } = deps.pageData()
      return rest
    },
    submit: async (form, submitter, captured) => {
      // As use:enhance: the submitter's formaction wins, its name/value goes with the data.
      const own =
        submitter && submitter.hasAttribute('formaction')
          ? (submitter as HTMLButtonElement).formAction
          : form.action
      const action = deps.actionUrl ? deps.actionUrl(own) : own
      // The data enhance captured at submit time: by now the island's submit callback may have
      // disabled the submitter, and a disabled button is left out of a FormData built now.
      const body = captured ?? (submitter ? new FormData(form, submitter) : new FormData(form))
      const response = await deps.fetch(action, {
        method: 'POST',
        body,
        headers: { accept: 'application/json', 'x-sveltekit-action': 'true' },
        cache: 'no-store',
      })
      // The core's `form` takes the result (the island's next props carry it); the island's
      // `enhance` then resets the form and invalidates, in SvelteKit's order. Refreshing here,
      // before that reset, let the reset undo the new data (a checkbox ticked by new data
      // went back to its server-rendered default).
      const result = deps.deserialize(await response.text())
      await deps.applyAction(result)
      return result
    },
    replaceState: (url, state) => deps.shallow.replaceState(url, state),
    pushState: (url, state) => deps.shallow.pushState(url, state),
    pageState: () => deps.shallow.pageState(),
    beforeNavigate: (cb) => deps.navigation.beforeNavigate(cb),
    afterNavigate: (cb) => deps.navigation.afterNavigate(cb),
    onNavigate: (cb) => deps.navigation.onNavigate(cb),
    service: (name) => deps.service(name),
  }
}

/** The core's shallow routing (SvelteKit's own; page.state is App.PageState, a plain record here). */
// The island hands over a URL it already built with its own resolve(); here it only passes through.
/* eslint-disable svelte/no-navigation-without-resolve */
export const coreShallowRouting: IslandHostDeps['shallow'] = {
  replaceState: (url, state) => replaceState(url, state as App.PageState),
  pushState: (url, state) => pushState(url, state as App.PageState),
  pageState: () => ({ ...(page.state as Record<string, unknown>) }),
}
/* eslint-enable svelte/no-navigation-without-resolve */

let current: Sync | null = null

/** Put the host API on `window` for the mounted IslandHost; returns its removal. */
export function installIslandHost(sync: Sync, pageData: () => Record<string, unknown>): () => void {
  current = sync
  const api = createIslandHostApi({
    goto,
    invalidate,
    invalidateAll,
    applyAction,
    deserialize: (text) => deserialize(text),
    publicEnv: { ...publicEnv } as Record<string, string>,
    pageData,
    fetch: (...args) => fetch(...args),
    sync: async () => {
      if (current) await current()
    },
    navigation: islandNavigation.api,
    service: clientService,
    shallow: coreShallowRouting,
  })
  ;(window as unknown as Record<string, unknown>)[ISLAND_HOST_GLOBAL] = api
  return () => {
    if (current !== sync) return
    current = null
    delete (window as unknown as Record<string, unknown>)[ISLAND_HOST_GLOBAL]
  }
}

/** Load an island client entry (a seam: component specs replace it). */
export async function importIslandEntry(url: string): Promise<IslandClientEntry> {
  const entry = (await import(/* @vite-ignore */ url)) as Partial<IslandClientEntry>
  if (typeof entry.hydrate !== 'function')
    throw new Error(`island entry ${url} exports no hydrate()`)
  return entry as IslandClientEntry
}

/**
 * An embed's form post target (§11): a post to the host page itself (a relative `?/<action>`, which
 * the browser resolves against the host page's URL) goes to the embed's action route
 * `/_embed/<id>/<name>?/<action>`; any other address is posted to as written.
 */
export function embedActionUrl(href: string, hostHref: string, actionPath: string): string {
  const url = new URL(href, hostHref)
  const host = new URL(hostHref)
  if (url.origin !== host.origin || url.pathname !== host.pathname) return url.href
  return new URL(`${actionPath}${url.search}`, host).href
}
