/**
 * The island's own state (plan/phase-module-releases.md §9). An official-module page runs in the
 * browser with its own Svelte runtime, outside the core's SvelteKit router; the client build maps
 * `$app/*` to the small shims next to this file, which read the island's props from here and reach
 * the core router through `window.__eigenIslandHost` (contract `IslandHostApi`).
 *
 * Every client entry (a page's, an embed's) is built as its own self-contained bundle, so each
 * island has its own copy of this state: the generated entry sets `island.props` on hydrate and on
 * every `update(props)`; `enhance` sets `form` after an action. An embed (§11) gets its own host
 * API through `hydrate(target, props, host)`.
 */
import {
  ISLAND_HOST_GLOBAL,
  type IslandHostApi,
  type IslandProps,
} from '../../../../contracts/official-module'

export const island: { props: IslandProps | null; coreData: Record<string, unknown> } = $state({
  props: null,
  coreData: {},
})

/** §13: bumped by this island's shallow routing, so `page.state` re-reads the core's. */
export const shallow = $state({ tick: 0 })

/** The current island props; throws before the first hydrate (a shim used outside an island). */
export function islandProps(): IslandProps {
  if (!island.props) throw new Error('module island: no island props (used before hydrate)')
  return island.props
}

let ownHost: IslandHostApi | null = null

/**
 * The generated entry's hydrate: keeps the host API it was given (an embed's), or none (the
 * window's). Every client entry is its own bundle with its own copy of this state, so two islands
 * of one module on screen together never share it.
 */
export function setIslandHost(host: IslandHostApi | undefined): void {
  ownHost = host ?? null
}

/** The island's host: the one hydrate was given, else the core's on window; throws when neither. */
export function islandHost(): IslandHostApi {
  if (ownHost) return ownHost
  const host = (window as unknown as Record<string, IslandHostApi | undefined>)[ISLAND_HOST_GLOBAL]
  if (!host)
    throw new Error(`module island: window.${ISLAND_HOST_GLOBAL} is missing (no core page host)`)
  return host
}
