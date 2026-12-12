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
import { island } from './core/src/lib/module-kit/shims/island.svelte'

type IslandProps = NonNullable<typeof island.props>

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
