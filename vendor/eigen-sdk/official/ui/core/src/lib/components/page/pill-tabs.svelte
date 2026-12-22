<script lang="ts" generics="T extends string | null = string">
  /* eslint-disable svelte/no-navigation-without-resolve -- tab hrefs go through appHref(), which calls resolve() */
  import type { Component, Snippet } from 'svelte'
  import type { Pathname } from '../../../../app-types'
  import { appHref } from '../../shell/href'

  /**
   * The one segmented control (owner 12-21: every pill switch slides): a muted track with one white pill that
   * slides (position + width) to the current item. Items are links (`href`, page navigation — sub-navs, Email's
   * Mailbox | Studio), buttons (`onselect`, in-page state — scopes, filters, view toggles) or form submits (`name`,
   * each item's `value` — the calendar's week toggle). One size: a 32px track (--control-h) with 24px items. Each label reserves its medium-weight width up front, so the
   * current item's heavier font never shifts its neighbours. Before the first measure (server render, hydration)
   * the current item paints its own pill, so nothing flashes empty. `trailing` renders inside the track after the
   * items (e.g. a person select); while no item is current the pill hides.
   *
   * Semantics by `role`: `nav` (links, aria-current), `group` (toggle buttons, aria-pressed), `tablist` (tabs,
   * aria-selected) and `radiogroup` (radios, aria-checked); the last two move with the arrow keys. An item can
   * carry a `count` (mono, after the label; `countTone` destructive/primary) and be `disabled`. `fill` stretches
   * the track to its container's width, the items sharing it equally.
   */
  type Item = {
    id: T
    label: string
    href?: string
    icon?: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' }>
    /** A marker after the label (e.g. a shared view's people icon), named by `iconEndLabel` for screen readers. */
    iconEnd?: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' }>
    iconEndLabel?: string
    title?: string
    /** Runs on a link click before navigation (e.g. remember a choice in a cookie). */
    onclick?: () => void
    /** A number after the label (open tasks, unread), in the kit's mono. */
    count?: number | string
    countTone?: 'default' | 'destructive' | 'primary'
    disabled?: boolean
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
    fill = false,
    iconOnly = false,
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
    /** `nav` page navigation (links), `group` toggles, `tablist` tabs over a panel, `radiogroup` one of N. */
    role?: 'nav' | 'group' | 'tablist' | 'radiogroup'
    /** The hrefs are already resolved (built with resolve() or a bare `?query`), so they are used as given. */
    resolved?: boolean
    /** Full width, the items sharing it equally (a segmented control over a panel). */
    fill?: boolean
    /** Icon-only items (a tight menu, e.g. the profile menu's theme switch): square 24px items, each label kept for
     *  screen readers and as the tooltip. Every item needs an `icon`. */
    iconOnly?: boolean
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
  const itemSize = $derived(iconOnly ? 'size-(--control-h-xs) text-xs' : 'h-(--control-h-xs) px-3 text-xs gap-1.5')
  const iconSize = 'size-(--icon-xs)'
  const COUNT_TONE = { default: '', destructive: 'text-destructive', primary: 'text-primary' } as const

  /** Tabs and radios move with the arrow keys (the next enabled item is picked and focused). */
  function onkeydown(e: KeyboardEvent) {
    if (role !== 'tablist' && role !== 'radiogroup') return
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    const enabled = tabs.filter((t) => !t.disabled)
    const at = enabled.findIndex((t) => t.id === current)
    const next = enabled[(at + step + enabled.length) % enabled.length]
    if (!next) return
    e.preventDefault()
    onselect?.(next.id)
    const track = e.currentTarget as HTMLElement
    requestAnimationFrame(() => track.querySelector<HTMLElement>('[data-pill-on]')?.focus())
  }
</script>

{#snippet body(tab: Item)}
  {#if tab.icon}<tab.icon class={iconSize} aria-hidden="true" />{/if}
  <!-- An aria-hidden twin (medium weight, zero height, invisible, CSS content so the text stays single) fixes the width for both weights; on the label itself the twin was read into the name: "BannerBanner". -->
  {#if iconOnly && tab.icon}<span class="sr-only">{tab.label}</span>{:else}<span class="pill-tabs-label">{tab.label}<span class="pill-tabs-reserve" aria-hidden="true" data-label={tab.label}></span></span>{/if}
  {#if tab.iconEnd}<tab.iconEnd class="{iconSize} opacity-70" aria-hidden="true" />{#if tab.iconEndLabel}<span class="sr-only">{tab.iconEndLabel}</span>{/if}{/if}
  {#if tab.count !== undefined}<span class="type-mono {COUNT_TONE[tab.countTone ?? 'default']}">{tab.count}</span>{/if}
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
    {@const cls = `relative flex shrink-0 items-center justify-center rounded-full disabled:pointer-events-none disabled:opacity-50 ${fill ? 'flex-1' : ''} whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring ${itemSize} ${
      on ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'
    } ${on && !pill ? 'pill-tabs-pill' : ''}`}
    {#if tab.href !== undefined}
      <a
        href={resolved ? tab.href : appHref(tab.href as Pathname)}
        aria-current={on ? 'page' : undefined}
        data-pill-on={on ? '' : undefined}
        data-testid={tabTestId(tab.id)}
        title={tab.title ?? (iconOnly ? tab.label : undefined)}
        onclick={tab.onclick}
        class={cls}>{@render body(tab)}</a
      >
    {:else}
      <button
        type={name ? 'submit' : 'button'}
        {name}
        value={name ? (tab.id ?? '') : undefined}
        role={role === 'tablist' ? 'tab' : role === 'radiogroup' ? 'radio' : undefined}
        aria-pressed={role === 'group' || role === 'nav' ? on : undefined}
        aria-selected={role === 'tablist' ? on : undefined}
        aria-checked={role === 'radiogroup' ? on : undefined}
        tabindex={(role === 'tablist' || role === 'radiogroup') && !on ? -1 : undefined}
        disabled={tab.disabled}
        data-pill-on={on ? '' : undefined}
        data-testid={tabTestId(tab.id)}
        title={tab.title ?? (iconOnly ? tab.label : undefined)}
        onclick={() => onselect?.(tab.id)}
        class={cls}>{@render body(tab)}</button
      >
    {/if}
  {/each}
  {#if trailing}{@render trailing()}{/if}
{/snippet}

{#if role === 'nav'}
  <nav
    class="relative flex h-(--control-h) w-fit max-w-full items-center gap-0.5 overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-muted p-1 {className}"
    aria-label={label}
    data-testid={testId}
    {@attach measure}
  >
    {@render items()}
  </nav>
{:else}
  <div
    class="relative flex h-(--control-h) max-w-full items-center gap-0.5 overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-muted p-1 {fill
      ? 'w-full'
      : 'w-fit'} {className}"
    {role}
    {onkeydown}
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
  /* The width twin: a zero-height flex item (the span itself — an inline ::after inside it would
     still open a line box and push the label up), as wide as the label in the selected weight. */
  .pill-tabs-reserve {
    display: block;
    height: 0;
    overflow: hidden;
    visibility: hidden;
    user-select: none;
    pointer-events: none;
  }
  .pill-tabs-reserve::after {
    content: attr(data-label);
    font-weight: 500;
  }
  :global(.dark) .pill-tabs-pill {
    /* Dark raises by a lighter step, not a shadow (layout.css, Ocean dark). */
    background: rgb(255 255 255 / 0.13);
    box-shadow: none;
  }
</style>
