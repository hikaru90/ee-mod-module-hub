import type { IslandBeforeNavigate, IslandNavigation } from '../../../../contracts/official-module'
/**
 * `$app/navigation` inside a module island: navigation and refresh go through the core router.
 * Supported: goto, invalidate, invalidateAll, replaceState, pushState (shallow routing, §13), and (§13) the lifecycle beforeNavigate,
 * afterNavigate, onNavigate, with SvelteKit's call shape: called while a component initialises,
 * registered with the core router through the island host, dropped when the component is
 * destroyed. Any other name fails the module build (not exported).
 */
import type { AfterNavigate, BeforeNavigate, OnNavigate } from '@sveltejs/kit'
import { onDestroy } from 'svelte'
import { islandHost, shallow } from './island.svelte'

export const goto: (
  href: string | URL,
  opts?: {
    replaceState?: boolean
    noScroll?: boolean
    keepFocus?: boolean
    invalidateAll?: boolean
  },
) => Promise<void> = (href, opts) => islandHost().goto(String(href), opts)

export const invalidateAll = (): Promise<void> => islandHost().invalidateAll()

/** The core's invalidate: only the loads that `depends(dep)` rerun (a module load's register on the core's). */
export const invalidate = (resource: string | URL | ((url: URL) => boolean)): Promise<void> =>
  islandHost().invalidate(resource)

/** The core's navigation as SvelteKit's type (the same fields; the core router made it). */
const asKit = <T>(nav: IslandNavigation | IslandBeforeNavigate): T => nav as unknown as T

export function beforeNavigate(callback: (navigation: BeforeNavigate) => void): void {
  onDestroy(islandHost().beforeNavigate((nav) => callback(asKit<BeforeNavigate>(nav))))
}

export function afterNavigate(callback: (navigation: AfterNavigate) => void): void {
  onDestroy(islandHost().afterNavigate((nav) => callback(asKit<AfterNavigate>(nav))))
}

export function onNavigate(
  callback: (navigation: OnNavigate) => void | (() => void) | Promise<void | (() => void)>,
): void {
  onDestroy(islandHost().onNavigate((nav) => callback(asKit<OnNavigate>(nav))))
}

/** Shallow routing (§13): the core's own; the island's `page.state` follows (Back/Forward too). */
export function replaceState(url: string | URL, state: App.PageState): void {
  islandHost().replaceState(String(url), state as Record<string, unknown>)
  shallow.tick++
}

export function pushState(url: string | URL, state: App.PageState): void {
  islandHost().pushState(String(url), state as Record<string, unknown>)
  shallow.tick++
}
