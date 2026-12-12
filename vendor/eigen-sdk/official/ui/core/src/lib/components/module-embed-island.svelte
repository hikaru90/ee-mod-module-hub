<script lang="ts">
  import type { ActionResult } from '@sveltejs/kit'
  import { onMount, untrack } from 'svelte'
  import { applyAction, deserialize } from '$app/forms'
  import {
    afterNavigate,
    beforeNavigate,
    goto,
    invalidate,
    invalidateAll,
    onNavigate,
  } from '$app/navigation'
  import { page } from '$app/state'
  import { clientService } from '../module-host/client-services'
  import type { EmbedPayload } from '../module-host/embed-payload'
  import { coreShallowRouting, createIslandHostApi, embedActionUrl } from '../module-host/island-host-api'
  import {
    createIslandMount,
    syncAllIslands,
    syncIslandsOnHistory,
  } from '../module-host/island-mount'
  import { islandNavigation } from '../module-host/island-navigation'
  import { publicEnv } from '../module-host/island-public-env'
  import { embedActionPath } from '../../../contracts/official-module'

  /**
   * A present embed (ModuleEmbed renders this only when the payload is not null). The embed gets
   * its own host API (never the window's): its forms post to `/_embed/<id>/<name>?/<action>`, and
   * after a post or `invalidateAll()` the HOST page is invalidated first, so the host's load runs
   * `loadEmbed` again and hands this component the new payload through its `embed` prop; then the
   * island is updated from that prop (`sync` reads it after a tick). The last action result stays
   * the island's `form` until the next post.
   */
  let { embed, props: placed }: { embed: EmbedPayload; props?: Record<string, unknown> } = $props()

  // The island owns this markup once hydrated: Svelte prints it once and never re-renders it.
  // Printed INSIDE its own element: the module's server render carries Svelte's own hydration
  // markers (`<!---->`), and the core's {@html} ends at the first empty comment among its
  // top-level nodes, so bare module html ended the block early (hydration_mismatch: the whole
  // layout re-rendered). Wrapped, the block is one element followed by the core's anchor.
  const initialHtml = untrack(
    () =>
      `<div class="contents">${embed.html}</div>`,
  )

  let shell: HTMLElement
  /** The module's root: the element the wrapped server html put first in `shell`. */
  const target = () => shell.firstElementChild as HTMLElement
  let form: unknown = null

  const host = createIslandHostApi({
    goto,
    invalidate: (resource) => invalidate(resource),
    invalidateAll: () => invalidateAll(),
    applyAction: async (result: ActionResult) => {
      // The result belongs to the embed, never to the host page's `form`; a redirect or an error
      // is the page's business, as SvelteKit's applyAction handles it.
      if (result.type === 'success' || result.type === 'failure') form = result.data ?? null
      else await applyAction(result)
    },
    deserialize: (text) => deserialize(text),
    publicEnv: { ...publicEnv } as Record<string, string>,
    pageData: () => page.data as Record<string, unknown>,
    fetch: (...args) => fetch(...args),
    // A host-page refresh changes every island on the page, so all live ones re-read their payload.
    sync: () => syncAllIslands(),
    actionUrl: (href) =>
      embedActionUrl(
        href,
        window.location.href,
        embedActionPath(embed.id, embed.embed.split('.')[1]),
      ),
    navigation: islandNavigation.api,
    service: clientService,
    shallow: coreShallowRouting,
  })
  const mount = createIslandMount({
    target,
    // The embed's `[data-embed]` element: `data-hydrated` once the module's entry owns its html.
    hydratedOn: () => shell,
    // The placing page's props join the embed's own data (module-embed.svelte).
    current: () => ({
      ...embed,
      props: { ...embed.props, data: placed ? { ...embed.props.data, ...placed } : embed.props.data, form },
    }),
    host,
  })

  onMount(() => {
    // Back/Forward over a shallow entry (pushState) is no navigation: the island re-reads page.state.
    const stopHistory = syncIslandsOnHistory(window)
    void mount.sync()
    return () => {
      stopHistory()
      mount.destroy()
    }
  })

  // §13: the core router's lifecycle reaches the islands through the page's one hub.
  beforeNavigate((nav) => islandNavigation.before(nav))
  onNavigate((nav) => islandNavigation.on(nav))
  afterNavigate((nav) => {
    void mount.sync()
    void islandNavigation.after(nav, () => syncAllIslands())
  })
</script>

<svelte:head>
  {#each embed.css as href (href)}
    <link rel="stylesheet" {href} />
  {/each}
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- the module's own server render -->
  {@html embed.head}
</svelte:head>

<!-- The embed's element in the host page (data-island / data-embed) is this one, as before the wrap. -->
<div bind:this={shell} class="contents" data-island={embed.id} data-embed={embed.embed}>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- the module's own server render -->
  {@html initialHtml}
</div>
