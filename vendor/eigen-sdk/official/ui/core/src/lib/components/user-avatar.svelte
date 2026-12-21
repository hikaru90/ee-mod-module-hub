<script lang="ts" module>
  import { AVATAR_PX as PX_OF, type AvatarSize as Size } from './ui/avatar'
  export { AVATAR_PX, type AvatarSize } from './ui/avatar'

  /** The status dot on an avatar of `px`: about 30 % of it (24 → 8, 32 → 10, 48 → 14), never under 8. */
  export function presenceDotPx(px: number): number {
    return Math.max(8, Math.round(px * 0.3))
  }
</script>

<script lang="ts">
  import { m } from '../paraglide/messages.js'
  import type { PresenceView } from '../messages/presence'
  import PresenceDot from '../messages/presence-dot.svelte'
  import { initialsOf } from '../profile/profile'
  import * as Avatar from './ui/avatar'

  /**
   * A person's picture (P-5), or their initials when they have none yet (or
   * the picture can't load): the kit's Avatar (shadcn) in one of its four sizes (sm 24, default 32,
   * lg 48, xl 96 — owner 2026-12-21, The kit). Rounded square like Slack; `round` for a circle.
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
    size = 'default',
    round = false,
    presence = null,
    now = undefined,
    dotTestid = 'presence-dot',
    class: className = '',
    testid = 'user-avatar',
  }: {
    name: string | null | undefined
    image?: string | null
    size?: Size
    round?: boolean
    /** The person's status: a dot on the avatar's corner (none when null). */
    presence?: PresenceView | null
    /** The time the status words are said against (now when not given). */
    now?: Date
    dotTestid?: string
    class?: string
    testid?: string
  } = $props()

  let status = $state<'loading' | 'loaded' | 'error'>('loading')
  const px = $derived(PX_OF[size])
  const label = $derived(name?.trim() || m.ui_avatar_unknown_person())
  const dot = $derived(presenceDotPx(px))
  /**
   * The corner's radius in CSS: half the size for a circle, else the radius
   * token the square uses (a brand style's own scale wins, as in the
   * rounded-* utilities), never more than half the size.
   */
  const radius = $derived(
    round
      ? `${px / 2}px`
      : px >= 96
        ? `min(var(--radius-2xl, calc(var(--radius) * 1.8)), ${px / 2}px)`
        : px >= 48
        ? `min(var(--radius-xl, calc(var(--radius) * 1.4)), ${px / 2}px)`
        : `min(var(--radius-md, calc(var(--radius) * 0.8)), ${px / 2}px)`,
  )
  const dotInset = $derived(`calc(${radius} * 0.29289 - ${dot / 2}px)`)
</script>

{#snippet face()}
  <Avatar.Root
    {size}
    shape={round ? 'round' : 'square'}
    bind:loadingStatus={status}
    class={presence ? '' : className}
    role="img"
    aria-label={label}
    data-testid={testid}
    data-has-image={image && status === 'loaded' ? 'true' : 'false'}
  >
    {#if image}<Avatar.Image src={image} alt="" loading="lazy" decoding="async" />{/if}
    <Avatar.Fallback aria-hidden="true">{initialsOf(name)}</Avatar.Fallback>
  </Avatar.Root>
{/snippet}

{#if presence}
  <!-- The dot sits beside the picture, not inside it: the picture clips (overflow-hidden) and is
       one image to screen readers, while the dot keeps its own words. -->
  <span
    class={['relative flex shrink-0 items-center justify-center', className]}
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
