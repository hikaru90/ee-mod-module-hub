/**
 * Island props for a module repo's component specs. There `$app/*` resolves to the island shims (as the
 * module build maps them), which read the props the generated client entry's `hydrate` sets and throw
 * before it. A spec has no hydrate, so the template's components setup (templates/module-repo/
 * vitest.components-setup.ts) sets them here before each test; a spec overrides
 * with its own `setIslandTestProps({...})`. Test code only — never imported by a page.
 *
 * Defaults are the core's component-test page (src/lib/vitest-stubs/app-state.svelte.ts): the test
 * page's url and empty data (no `shell`: not inside the signed-in app), plus what a fresh page load
 * has: no params, no form result, status 200, no layouts.
 */
import { island, setIslandHost } from './core/src/lib/module-kit/shims/island.svelte'

type IslandProps = NonNullable<typeof island.props>
type IslandHostApi = NonNullable<Parameters<typeof setIslandHost>[0]>

/** Sets the island's props as hydrate does (`island.coreData`, then `island.props`). */
export function setIslandTestProps(overrides: Partial<IslandProps> & { coreData?: Record<string, unknown> } = {}): void {
  const { coreData = {}, ...props } = overrides
  island.coreData = coreData
  island.props = {
    data: {},
    layoutData: [],
    form: null,
    url: window.location.href,
    params: {},
    status: 200,
    ...props,
  }
}

/** Back to before hydrate: the shims throw again. */
export function resetIslandTestProps(): void {
  island.props = null
  island.coreData = {}
}

/** One `use:enhance` post the test page host received. */
export type IslandTestSubmission = { action: string; fields: Record<string, string[]>; submitter: HTMLElement | null }

/** The test page host: the IslandHostApi plus what it recorded. */
export type IslandTestHost = IslandHostApi & { submissions: IslandTestSubmission[] }

/**
 * A page host for component specs (contract `IslandHostApi`), what the core's own component specs get
 * from the `$app/*` stubs (src/lib/vitest-stubs/): nothing is fetched — `submit` records the post and
 * resolves to `{ type: 'success', status: 200 }` (a spec passes `submit` for another result),
 * navigation and invalidation resolve, shallow routing keeps `pageState`, the lifecycle registrations
 * are no-ops returning their removal, `publicEnv` is empty, `coreData` is the island's own, and
 * `service(name)` throws `service_unavailable` as a core without that service does.
 */
export function createIslandTestHost(overrides: Partial<IslandHostApi> = {}): IslandTestHost {
  const submissions: IslandTestSubmission[] = []
  let state: Record<string, unknown> = {}
  const off = () => () => undefined
  return {
    submissions,
    goto: () => Promise.resolve(),
    invalidateAll: () => Promise.resolve(),
    invalidate: () => Promise.resolve(),
    replaceState: (_url, next) => {
      state = next
    },
    pushState: (_url, next) => {
      state = next
    },
    pageState: () => state,
    submit: (form, submitter, body) => {
      // What the island's enhance captured at submit time, as the core host posts it.
      const fd = body ?? new FormData(form, submitter)
      const fields: Record<string, string[]> = {}
      for (const k of new Set(fd.keys())) fields[k] = fd.getAll(k).map(String)
      const action = submitter?.hasAttribute('formaction')
        ? (submitter.getAttribute('formaction') ?? '')
        : (form.getAttribute('action') ?? '')
      submissions.push({ action, fields, submitter })
      return Promise.resolve({ type: 'success', status: 200 })
    },
    publicEnv: {},
    coreData: () => island.coreData,
    beforeNavigate: off,
    afterNavigate: off,
    onNavigate: off,
    service: (name) => {
      throw Object.assign(new Error(`module island test host: no client service "${name}"`), { code: 'service_unavailable' })
    },
    ...overrides,
  }
}

/**
 * Installs a test page host as the island's (as hydrate does with an embed's host) and returns it; the
 * template's components setup calls it before each test, a spec overrides with its own call.
 */
export function setIslandTestHost(overrides: Partial<IslandHostApi> = {}): IslandTestHost {
  const host = createIslandTestHost(overrides)
  setIslandHost(host)
  return host
}

/** No test host: the shims fall back to `window.__eigenIslandHost` and throw without one, as in production. */
export function resetIslandTestHost(): void {
  setIslandHost(undefined)
}
