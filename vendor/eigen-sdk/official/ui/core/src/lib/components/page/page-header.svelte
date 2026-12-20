<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve -- tab hrefs go through appHref(), which calls resolve() */
  import type { Snippet } from 'svelte'
  import { m } from '../../paraglide/messages.js'
  import type { AreaTab } from '../../shell/area-nav'
  import { appHref } from '../../shell/href'
  import PageTitle from './page-title.svelte'

  /**
   * The one page header (C3b): the title row (`PageTitle`: the pane's first 80px row —
   * mark, h1, "?", status pill, actions at its right end), then an optional short subline
   * (`description`, a few words — not an explanation), optional status pill,
   * optional actions on the right, optional sub-nav tabs below. What a page
   * is and how it works goes in `info`: a "?" button next to the title opens
   * it on demand (Contribute 19fc700d, b732961f), never a block on the page. Every area page in the shell uses it. `part` (the area's
   * module id) puts the part's mark — its icon on its website colour — next
   * to the title, as on the dashboard's module cards. `lead` is an area's
   * primary switch (Email's Mailbox | Studio): its own row, left-aligned under
   * the title; the tabs follow on their own row in the same pill track as
   * every other set of tabs (owner 2026-12-20: one tab style, no underlines).
   */
  let {
    title,
    part,
    muted = false,
    description,
    info,
    infoLabel,
    status,
    actions,
    lead,
    tabs,
    current,
    navLabel,
    navTestId,
    tabTestId = (id: string) => `area-tab-${id}`,
  }: {
    title: string
    part?: string | null
    /** Grey mark: the part is switched off (the in-shell switched-off page). */
    muted?: boolean
    description?: string | null
    info?: Snippet
    infoLabel?: string
    status?: { label: string; on: boolean } | null
    actions?: Snippet
    lead?: Snippet
    tabs?: readonly Pick<AreaTab, 'id' | 'label' | 'href'>[]
    current?: string | null
    navLabel?: string
    navTestId?: string
    tabTestId?: (id: string) => string
  } = $props()

</script>

<header class="flex min-w-0 flex-col" data-page-head data-testid="page-header">
  <PageTitle {title} {part} {muted} {info} {infoLabel} {status} {actions} />
  {#if description}
    <p class="max-w-[65ch] text-sm text-muted-foreground" data-testid="page-description">
      {description}
    </p>
  {/if}
  {#if lead}
    <div class="{description ? 'mt-4' : 'mt-1'} flex min-w-0 flex-wrap items-center gap-3" data-testid="page-lead">
      {@render lead()}
    </div>
  {/if}
  {#if tabs && tabs.length > 0}
    <!-- Controls are pills: a pill track, the current tab the lit light pill on it (surface-light). One
         style for every tab row, second levels too (owner 2026-12-20: no underlined tabs). -->
    <nav
      class="{description || lead ? 'mt-4' : 'mt-1'} flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full bg-muted p-1"
      aria-label={navLabel ?? m.nav_page_sections({ title })}
      data-testid={navTestId}
    >
      {#each tabs as tab (tab.id)}
        <a
          href={appHref(tab.href)}
          aria-current={current === tab.id ? 'page' : undefined}
          data-testid={tabTestId(tab.id)}
          class="shrink-0 rounded-full px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring {current ===
          tab.id
            ? 'surface-light font-medium'
            : 'text-muted-foreground hover:text-foreground'}">{tab.label}</a
        >
      {/each}
    </nav>
  {/if}
</header>
