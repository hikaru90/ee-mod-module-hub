import type {
  IslandBeforeNavigate,
  IslandHostApi,
  IslandNavigation,
} from '../../../contracts/official-module'

/**
 * The core router's navigation lifecycle, fanned out to islands (plan/phase-module-releases.md §13).
 * Every page host component (IslandHost, an embed) registers SvelteKit's beforeNavigate /
 * onNavigate / afterNavigate once and hands each navigation here; one navigation reaches the
 * islands once however many hosts are on the page (deduplicated by the navigation object, which
 * SvelteKit shares between its callbacks). Islands register through `IslandHostApi`; each
 * registration returns its removal, which the island's shim calls when its component goes.
 */
type Before = (nav: IslandBeforeNavigate) => void
type After = (nav: IslandNavigation) => void
type On = (nav: IslandNavigation) => void | (() => void) | Promise<void | (() => void)>

export type IslandNavigationApi = Pick<
  IslandHostApi,
  'beforeNavigate' | 'afterNavigate' | 'onNavigate'
>

export type IslandNavigationHub = {
  /** For the core hosts: each navigation from SvelteKit's callbacks. */
  before: (nav: IslandBeforeNavigate) => void
  on: (nav: IslandNavigation) => Promise<(() => void) | void>
  /** `settle` runs first (every island re-reads its props), then the island callbacks. */
  after: (nav: IslandNavigation, settle: () => Promise<void>) => Promise<void>
  /** For islands (IslandHostApi). */
  api: IslandNavigationApi
}

export function createIslandNavigationHub(opts: {
  /** The page as it is now, for the `enter` call to a callback registered outside a navigation. */
  current: () => IslandNavigation['to']
  defer?: (fn: () => void) => void
}): IslandNavigationHub {
  const before = new Set<Before>()
  const after = new Set<After>()
  const on = new Set<On>()
  const seen = {
    before: new WeakSet<object>(),
    on: new WeakSet<object>(),
    after: new WeakSet<object>(),
  }
  const defer = opts.defer ?? queueMicrotask
  // A navigation whose afterNavigate is being delivered: islands hydrated while it settles get it.
  let pending = 0
  const first = (kind: keyof typeof seen, nav: object): boolean => {
    if (seen[kind].has(nav)) return false
    seen[kind].add(nav)
    return true
  }
  const add = <T>(set: Set<T>, cb: T): (() => void) => {
    set.add(cb)
    return () => void set.delete(cb)
  }

  return {
    before(nav) {
      if (!first('before', nav)) return
      for (const cb of [...before]) cb(nav)
    },
    async on(nav) {
      if (!first('on', nav)) return
      const done = await Promise.all([...on].map((cb) => cb(nav)))
      return () => {
        for (const fn of done) if (typeof fn === 'function') fn()
      }
    },
    async after(nav, settle) {
      if (!first('after', nav)) return
      pending++
      try {
        await settle()
      } finally {
        pending--
      }
      for (const cb of [...after]) cb(nav)
    },
    api: {
      beforeNavigate: (cb) => add(before, cb),
      onNavigate: (cb) => add(on, cb),
      afterNavigate(cb) {
        const remove = add(after, cb)
        if (pending === 0) {
          // As SvelteKit on mount: the page the callback's component came up on.
          defer(() => {
            if (!after.has(cb)) return
            cb({
              from: null,
              to: opts.current(),
              type: 'enter',
              willUnload: false,
              complete: Promise.resolve(),
            })
          })
        }
        return remove
      },
    },
  }
}

/** The page's one hub (browser): every page host and embed shares it. */
export const islandNavigation: IslandNavigationHub = createIslandNavigationHub({
  current: () => ({ url: new URL(window.location.href), params: null, route: { id: null } }),
})
