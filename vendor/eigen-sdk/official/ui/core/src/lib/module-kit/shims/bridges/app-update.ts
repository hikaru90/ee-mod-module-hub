/**
 * `$lib/app-update/state.svelte` in a module island (§13): the core's stale-build keeper, through
 * the `app.update` client service. Same exports as the core's: `appUpdate` (detected, inline),
 * `checkUpdated()` and `reloadPage()`; every read and write goes to the core's keeper at call time,
 * so an island's "this build is stale" (an inline notice counting itself) is the core's state and
 * the core's reload banner sees it. Module-level, like the core's: no component context needed.
 */
import type { IslandClientService } from '../../../../../contracts/official-module'
import type { CheckUpdated } from '../../../app-update/detect'
import type { AppUpdate } from '../../../app-update/state.svelte'
import { islandHost } from '../island.svelte'

export type { AppUpdate } from '../../../app-update/state.svelte'

/** The core's keeper, looked up now (service_unavailable when the core has none). */
export function coreAppUpdate(): AppUpdate {
  const keeper = (islandHost().service('app.update') as IslandClientService<AppUpdate | null>).get()
  if (!keeper) throw new Error('app update: the core\'s "app.update" service has no keeper on this page')
  return keeper
}

export const appUpdate = {
  get detected(): boolean {
    return coreAppUpdate().detected
  },
  set detected(value: boolean) {
    coreAppUpdate().detected = value
  },
  get inline(): number {
    return coreAppUpdate().inline
  },
  set inline(value: number) {
    coreAppUpdate().inline = value
  },
}

export const checkUpdated: CheckUpdated = () => coreAppUpdate().check()

export function reloadPage(): void {
  coreAppUpdate().reload()
}
