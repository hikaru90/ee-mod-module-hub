<script lang="ts" module>
  /**
   * Where each track's pill last stood, for the track that replaces it (owner 2026-12-21: "I want it to use the
   * sliding tab component" — a module page's tabs live inside its island, so every tab click mounts a fresh
   * track; without this its pill would appear in place instead of sliding). Kept on globalThis because the core
   * and each module bundle carry their own copy of this component. Keyed by the track's label and item ids. A
   * track records its pill on every placement (`at` unset while it lives) and stamps `at` when it goes; a new
   * track takes the position if the old one still lives (mounted before it left) or left within CARRY_MS.
   */
  type Carry = { x: number; w: number; at?: number }
  const CARRY_MS = 3000
  const carried: Map<string, Carry> = ((globalThis as { __eePillTabsCarry?: Map<string, Carry> }).__eePillTabsCarry ??=
    new Map())

  /**
   * Between a track going and its replacement coming alive, `data-pill-carry` on <html> hides the current item's own
   * pre-measure pill: a module page's server HTML can be on screen for a frame before it hydrates, and that pill
   * would flash at the new item before the slide. A track coming alive (or CARRY_MS) lifts it.
   */
  let carryTimer: ReturnType<typeof setTimeout> | undefined
  function holdSelfPills(on: boolean) {
    clearTimeout(carryTimer)
    const root = document.documentElement
    if (!on) return root.removeAttribute('data-pill-carry')
    root.setAttribute('data-pill-carry', '')
    carryTimer = setTimeout(() => root.removeAttribute('data-pill-carry'), CARRY_MS)
  }
</script>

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

  const carryKey = $derived(`${label}|${tabs.map((t) => t.id).join(',')}`)
  // Read once, as the track is created: the first paint already shows the pill where the replaced track had it
  // (read later, the current item would paint its own pill for a frame first).
  // svelte-ignore state_referenced_locally
  const carriedIn: Carry | undefined = ((c) => (c && (c.at === undefined || Date.now() - c.at < CARRY_MS) ? c : undefined))(
    carried.get(carryKey),
  )
  let pill = $state<{ x: number; w: number } | null>(carriedIn ? { x: carriedIn.x, w: carriedIn.w } : null)
  let animate = $state(false)
  let carryPending = carriedIn !== undefined

  function measure(track: HTMLElement) {
    // Reads `current` so the attachment re-places the pill when the item changes.
    void current
    const key = carryKey
    const place = () => {
      const active = track.querySelector<HTMLElement>('[data-pill-on]')
      pill = active ? { x: active.offsetLeft, w: active.offsetWidth } : null
      if (pill) carried.set(key, { ...pill })
    }
    // While a carried pill waits for its first frame, the observer's first call must not move it.
    let holding = false
    holdSelfPills(false)
    if (carryPending) {
      // A fresh track replacing one a navigation took away: the pill starts where the old one stood, then slides.
      carryPending = false
      holding = true
      requestAnimationFrame(() => {
        animate = true
        requestAnimationFrame(() => {
          holding = false
          place()
        })
      })
    } else {
      place()
      // Slide only from the second placement on; the first lands in place.
      requestAnimationFrame(() => (animate = true))
    }
    const observer = new ResizeObserver(() => {
      if (!holding) place()
    })
    observer.observe(track)
    for (const child of track.children) observer.observe(child)
    return () => {
      observer.disconnect()
      if (pill) {
        carried.set(key, { ...pill, at: Date.now() })
        holdSelfPills(true)
      }
    }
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
  <!-- The ::after twin (medium weight, zero height, invisible) fixes the width for both weights; text stays single. -->
  {#if iconOnly && tab.icon}<span class="sr-only">{tab.label}</span>{:else}<span class="pill-tabs-label" data-label={tab.label}>{tab.label}</span>{/if}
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
        href={resolved ? tab.href : appHref(tab.href)}
        aria-current={on ? 'page' : undefined}
        data-pill-on={on ? '' : undefined}
        data-pill-self={on && !pill ? '' : undefined}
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
        data-pill-self={on && !pill ? '' : undefined}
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
    class="relative flex h-(--control-h) w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-muted p-1 {className}"
    aria-label={label}
    data-testid={testId}
    {@attach measure}
  >
    {@render items()}
  </nav>
{:else}
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    class="relative flex h-(--control-h) max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-muted p-1 {fill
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
  :global(:root[data-pill-carry]) .pill-tabs-pill[data-pill-self] {
    background: transparent;
    box-shadow: none;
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
