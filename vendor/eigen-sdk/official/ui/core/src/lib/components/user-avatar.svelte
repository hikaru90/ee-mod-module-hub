<script lang="ts" module>
  export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

  /** Pixel sizes: xs 20 (inline), sm 24 (lists), md 36 (message rows), lg 48, xl 96 (profile). */
  export const AVATAR_PX: Record<AvatarSize, number> = { xs: 20, sm: 24, md: 36, lg: 48, xl: 96 }

  /** The status dot on an avatar of `px`: about 30 % of it (24 → 8, 32 → 10, 40 → 12), never under 8. */
  export function presenceDotPx(px: number): number {
    return Math.max(8, Math.round(px * 0.3))
  }
</script>

<script lang="ts">
  import { m } from '../paraglide/messages.js'
  import type { PresenceView } from '../messages/presence'
  import PresenceDot from '../messages/presence-dot.svelte'
  import { initialsOf } from '../profile/profile'

  /**
   * A person's picture (P-5), or their initials when they have none yet (or
   * the picture can't load). Rounded square like Slack; `round` for a circle.
   *
   * With `presence`, the avatar carries the status dot itself — one rule
   * everywhere (owner, 2026-12-20): the dot is about 30 % of the avatar and its
   * centre sits exactly on the avatar's outline at 45° (for a circle of size D
   * and a dot of size d: D·0.1464 − d/2 in from the right and bottom edges; a
   * rounded square uses its corner radius r: r·0.2929 − d/2). Its ring is the
   * surface behind it: the container sets `--presence-ring` (the page
   * background when none does).
   */
  let {
    name,
    image = null,
    size = 'md',
    round = false,
    presence = null,
    now = undefined,
    dotTestid = 'presence-dot',
    class: className = '',
    testid = 'user-avatar',
  }: {
    name: string | null | undefined
    image?: string | null
    /** A named size, or pixels (32 for the sidebar's footer, 40 for its menu header). */
    size?: AvatarSize | number
    round?: boolean
    /** The person's status: a dot on the avatar's corner (none when null). */
    presence?: PresenceView | null
    /** The time the status words are said against (now when not given). */
    now?: Date
    dotTestid?: string
    class?: string
    testid?: string
  } = $props()

  /** The image URL that failed to load (initials until a different one arrives). */
  let failed = $state<string | null>(null)
  const px = $derived(typeof size === 'number' ? size : AVATAR_PX[size])
  const showImage = $derived(Boolean(image) && failed !== image)
  const label = $derived(name?.trim() || m.ui_avatar_unknown_person())
  const fontPx = $derived(Math.max(9, Math.round(px * 0.38)))
  const dot = $derived(presenceDotPx(px))
  /**
   * The corner's radius in CSS: half the size for a circle, else the radius
   * token the square uses (a brand style's own scale wins, as in the
   * rounded-* utilities), never more than half the size.
   */
  const radius = $derived(
    round
      ? `${px / 2}px`
      : px >= 48
        ? `min(var(--radius-xl, calc(var(--radius) * 1.4)), ${px / 2}px)`
        : `min(var(--radius-md, calc(var(--radius) * 0.8)), ${px / 2}px)`,
  )
  const dotInset = $derived(`calc(${radius} * 0.29289 - ${dot / 2}px)`)
</script>

{#snippet face()}
  <span
    class={[
      'relative inline-grid shrink-0 place-items-center overflow-hidden bg-primary/12 font-semibold text-primary select-none',
      round ? 'rounded-full' : px >= 48 ? 'rounded-xl' : 'rounded-md',
      presence ? '' : className,
    ]}
    style="width: {px}px; height: {px}px; font-size: {fontPx}px;"
    role="img"
    aria-label={label}
    data-testid={testid}
    data-has-image={showImage ? 'true' : 'false'}
  >
    {#if showImage && image}
      <img
        src={image}
        alt=""
        width={px}
        height={px}
        loading="lazy"
        decoding="async"
        class="size-full object-cover"
        onerror={() => (failed = image)}
      />
    {:else}
      <span aria-hidden="true" class="leading-none">{initialsOf(name)}</span>
    {/if}
  </span>
{/snippet}

{#if presence}
  <!-- The dot sits beside the picture, not inside it: the picture clips (overflow-hidden) and is
       one image to screen readers, while the dot keeps its own words. -->
  <span
    class={['relative inline-flex shrink-0 align-middle', className]}
    style="width: {px}px; height: {px}px;"
  >
    {@render face()}
    <PresenceDot
      {presence}
      now={now ?? new Date()}
      size={dot}
      class="absolute"
      style="right: {dotInset}; bottom: {dotInset};"
      testid={dotTestid}
    />
  </span>
{:else}
  {@render face()}
{/if}
