import type { IslandHostApi, IslandInstance, IslandProps } from '../../../contracts/official-module'
import { tick } from 'svelte'
import { importIslandEntry } from './island-host-api'

/**
 * The browser half shared by `IslandHost` (a module page) and `ModuleEmbed` (an embed,
 * plan/phase-module-releases.md §11): keeps one island in line with the payload its component
 * holds. `sync()` reads the current payload: the same client entry gets `update(props)`; another
 * entry is destroyed and the new one hydrated on its fresh server HTML. Calls run one after another.
 */
export type IslandMountSource = { client: string; html: string; props: IslandProps }

/**
 * Every live mount on the page (browser only: a mount joins on its first `sync`, which only the
 * browser calls, and leaves on `destroy`). A refresh of the host page reaches all of them, not
 * only the island that asked for it: another embed's post changes this one's data too.
 */
const live = new Set<() => Promise<void>>()

/** After a host-page refresh: every live island re-reads its payload (each once). */
export async function syncAllIslands(): Promise<void> {
  await Promise.all([...live].map((sync) => sync()))
}

/**
 * Back/Forward (`popstate` on `history`, the window) re-syncs every live island, so each re-reads
 * the core's `page.state`. A popstate between two shallow entries (pushState/replaceState) changes
 * the core's page.state without a navigation, so no afterNavigate reaches the islands; a popstate
 * that navigates is synced again by afterNavigate with the new props. Every host on the page
 * listens; one popstate syncs once. Returns the removal.
 */
const popsSeen = new WeakSet<Event>()
export function syncIslandsOnHistory(history: EventTarget): () => void {
  const onPop = (event: Event) => {
    if (popsSeen.has(event)) return
    popsSeen.add(event)
    void syncAllIslands()
  }
  history.addEventListener('popstate', onPop)
  return () => history.removeEventListener('popstate', onPop)
}

export function createIslandMount(opts: {
  target: () => HTMLElement
  /** The payload to show now (read after a tick, so the component's new props are in). */
  current: () => IslandMountSource
  /** An island-own host API (an embed's); absent, the island uses `window.__eigenIslandHost`. */
  host?: IslandHostApi
  /**
   * The element that carries `data-hydrated="true"` while the island's entry owns its html.
   * Until then (first load, or another entry's fresh server html after a navigation) the markup
   * takes no input: anything waiting to click or pick a file waits for this.
   */
  hydratedOn: () => HTMLElement
}): { sync: () => Promise<void>; destroy: () => void } {
  let instance: IslandInstance | null = null
  let entryUrl: string | null = null
  let queue: Promise<void> = Promise.resolve()
  let destroyed = false

  async function apply(): Promise<void> {
    await tick()
    // A sync that outlived its component (an invalidation that removed the embed, e.g. a notice
    // marked seen) would hydrate the island again into a detached target.
    if (destroyed) return
    const next = opts.current()
    if (instance && entryUrl === next.client) {
      instance.update(next.props)
      return
    }
    const target = opts.target()
    delete opts.hydratedOn().dataset.hydrated
    if (instance) {
      instance.destroy()
      instance = null
      target.innerHTML = next.html
    }
    entryUrl = next.client
    const entry = await importIslandEntry(next.client)
    if (destroyed) return
    instance = opts.host
      ? entry.hydrate(target, next.props, opts.host)
      : entry.hydrate(target, next.props)
    opts.hydratedOn().dataset.hydrated = 'true'
  }

  function sync(): Promise<void> {
    if (destroyed) return Promise.resolve()
    live.add(sync)
    // A failed run still rejects for its caller; the next run starts regardless.
    const run = queue.catch(() => undefined).then(apply)
    queue = run
    return run
  }

  return {
    sync,
    destroy() {
      destroyed = true
      live.delete(sync)
      instance?.destroy()
      instance = null
      if (entryUrl !== null) delete opts.hydratedOn().dataset.hydrated
    },
  }
}
