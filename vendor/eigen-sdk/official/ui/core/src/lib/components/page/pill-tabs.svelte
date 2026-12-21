<script lang="ts" generics="T extends string | null = string">
  /* eslint-disable svelte/no-navigation-without-resolve -- tab hrefs go through appHref(), which calls resolve() */
  import type { Component, Snippet } from 'svelte'
  import { appHref } from '../../shell/href'

  /**
   * The one segmented control (owner 12-21: every pill switch slides): a muted track with one white pill that
   * slides (position + width) to the current item. Items are links (`href`, page navigation — sub-navs, Email's
   * Mailbox | Studio), buttons (`onselect`, in-page state — scopes, filters, view toggles) or form submits (`name`,
   * each item's `value` — the calendar's week toggle). One size: a 32px track (--control-h) with 24px items. Each label reserves its medium-weight width up front, so the
   * current item's heavier font never shifts its neighbours. Before the first measure (server render, hydration)
   * the current item paints its own pill, so nothing flashes empty. `trailing` renders inside the track after the
   * items (e.g. a person select); while no item is current the pill hides.
   */
  type Item = {
    id: T
    label: string
    href?: string
    icon?: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' }>
    title?: string
    /** Runs on a link click before navigation (e.g. remember a choice in a cookie). */
    onclick?: () => void
  }
  let {
    tabs,
    current,
    label,
    testId,
    tabTestId = () => undefined,
    onselect,
    name,
    role = 'nav',
    resolved = false,
    trailing,
    class: className = '',
  }: {
    tabs: readonly Item[]
    current?: T | null
    label: string
    testId?: string
    tabTestId?: (id: T) => string | undefined
    /** Button items: called with the picked id. */
    onselect?: (id: T) => void
    /** Submit items: the form field name; each item submits its id as the value. */
    name?: string
    /** `nav` for page navigation (links), `group` for in-page switches (buttons). */
    role?: 'nav' | 'group'
    /** The hrefs are already resolved (built with resolve() or a bare `?query`), so they are used as given. */
    resolved?: boolean
    trailing?: Snippet
    class?: string
  } = $props()

  let pill = $state<{ x: number; w: number } | null>(null)
  let animate = $state(false)

  function measure(track: HTMLElement) {
    const place = () => {
      const active = track.querySelector<HTMLElement>('[data-pill-on]')
      pill = active ? { x: active.offsetLeft, w: active.offsetWidth } : null
    }
    // Reads `current` so the attachment re-places the pill when the item changes.
    void current
    place()
    const observer = new ResizeObserver(place)
    observer.observe(track)
    for (const child of track.children) observer.observe(child)
    // Slide only from the second placement on; the first lands in place.
    requestAnimationFrame(() => (animate = true))
    return () => observer.disconnect()
  }

  // One size (owner 2026-12-21, The kit): the track is a control (--control-h, 32px), its items xs controls
  // (--control-h-xs, 24px) — the same heights as the buttons beside it.
  const itemSize = 'h-(--control-h-xs) px-3 text-xs gap-1.5'
  const iconSize = 'size-(--icon-xs)'
</script>

{#snippet body(tab: Item)}
  {#if tab.icon}<tab.icon class={iconSize} aria-hidden="true" />{/if}
  <!-- The ::after twin (medium weight, zero height, invisible) fixes the width for both weights; text stays single. -->
  <span class="pill-tabs-label" data-label={tab.label}>{tab.label}</span>
{/snippet}

{#snippet items()}
  {#if pill}
    <span
      aria-hidden="true"
      class="pill-tabs-pill pointer-events-none absolute top-1 bottom-1 left-0 rounded-full {animate
        ? 'transition-[translate,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none'
        : ''}"
      style="translate: {pill.x}px 0; width: {pill.w}px"
    ></span>
  {/if}
  {#each tabs as tab (tab.id)}
    {@const on = current === tab.id}
    {@const cls = `relative inline-flex shrink-0 items-center rounded-full whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring ${itemSize} ${
      on ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'
    } ${on && !pill ? 'pill-tabs-pill' : ''}`}
    {#if tab.href !== undefined}
      <a
        href={resolved ? tab.href : appHref(tab.href)}
        aria-current={on ? 'page' : undefined}
        data-pill-on={on ? '' : undefined}
        data-testid={tabTestId(tab.id)}
        title={tab.title}
        onclick={tab.onclick}
        class={cls}>{@render body(tab)}</a
      >
    {:else}
      <button
        type={name ? 'submit' : 'button'}
        {name}
        value={name ? (tab.id ?? '') : undefined}
        aria-pressed={on}
        data-pill-on={on ? '' : undefined}
        data-testid={tabTestId(tab.id)}
        title={tab.title}
        onclick={() => onselect?.(tab.id)}
        class={cls}>{@render body(tab)}</button
      >
    {/if}
  {/each}
  {#if trailing}{@render trailing()}{/if}
{/snippet}

{#if role === 'nav'}
  <nav
    class="relative flex h-(--control-h) w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-muted p-1 {className}"
    aria-label={label}
    data-testid={testId}
    {@attach measure}
  >
    {@render items()}
  </nav>
{:else}
  <div
    class="relative flex h-(--control-h) w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-muted p-1 {className}"
    role="group"
    aria-label={label}
    data-testid={testId}
    {@attach measure}
  >
    {@render items()}
  </div>
{/if}

<style>
  .pill-tabs-pill {
    background: var(--card);
    box-shadow:
      0 1px 3px rgb(0 0 0 / 0.12),
      0 0 0 0.5px rgb(0 0 0 / 0.06);
  }
  .pill-tabs-label {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
  }
  .pill-tabs-label::after {
    content: attr(data-label);
    height: 0;
    overflow: hidden;
    visibility: hidden;
    font-weight: 500;
    user-select: none;
    pointer-events: none;
  }
  :global(.dark) .pill-tabs-pill {
    /* Dark raises by a lighter step, not a shadow (layout.css, Ocean dark). */
    background: rgb(255 255 255 / 0.13);
    box-shadow: none;
  }
</style>
