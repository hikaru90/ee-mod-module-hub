<script lang="ts">
  import { onMount } from 'svelte'
  import { appUpdate, reloadPage } from '../app-update/state.svelte'
  import ErrorNotice from './error-notice.svelte'
  import { Button } from './ui/button'
  import { m } from '../paraglide/messages.js'

  /**
   * "eigenEnterprise was updated — reload to open this." with a Reload button:
   * what a person sees where something failed to load because a new release
   * replaced the build their tab started on (src/lib/app-update/detect.ts).
   * Reloading the page is a browser affordance, not a company action, so it is
   * not a registry tool.
   */
  let {
    attempted,
    reload = reloadPage,
    class: className,
    testid,
  }: {
    /** What the page was doing when the load failed (for the agent brief). */
    attempted?: string
    reload?: () => void
    class?: string
    testid?: string
  } = $props()

  onMount(() => {
    appUpdate.inline += 1
    return () => {
      appUpdate.inline -= 1
    }
  })
</script>

<ErrorNotice class={className} {testid} error={m.ui_app_updated()} {attempted}>
  <Button size="sm" variant="outline" onclick={() => reload()}>{m.ui_reload()}</Button>
</ErrorNotice>
