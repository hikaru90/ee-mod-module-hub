<script lang="ts" module>
  /**
   * The avatar sizes (owner 2026-12-21, The kit): sm 24 (inline, chips, dense lists), default 32 (rows, the
   * sidebar, comments), lg 48 (a person's header, cards), xl 96 (the profile). Nothing in between.
   */
  export type AvatarSize = 'sm' | 'default' | 'lg' | 'xl'
  export const AVATAR_PX: Record<AvatarSize, number> = { sm: 24, default: 32, lg: 48, xl: 96 }
</script>

<script lang="ts">
  import { Avatar as AvatarPrimitive } from 'bits-ui'
  import { cn } from '../../../utils.js'

  let {
    ref = $bindable(null),
    loadingStatus = $bindable('loading'),
    size = 'default',
    shape = 'square',
    class: className,
    ...restProps
  }: AvatarPrimitive.RootProps & {
    size?: AvatarSize
    /** square = rounded corners (people, like Slack); round = a circle (presence stacks, AI co-workers). */
    shape?: 'square' | 'round'
  } = $props()
</script>

<AvatarPrimitive.Root
  bind:ref
  bind:loadingStatus
  data-slot="avatar"
  data-size={size}
  data-shape={shape}
  class={cn(
    'group/avatar relative flex size-8 shrink-0 items-center justify-center overflow-hidden select-none data-[size=lg]:size-12 data-[size=sm]:size-6 data-[size=xl]:size-24',
    'rounded-md data-[shape=round]:rounded-full data-[size=lg]:rounded-xl data-[size=xl]:rounded-2xl data-[shape=round]:data-[size=lg]:rounded-full data-[shape=round]:data-[size=xl]:rounded-full',
    className,
  )}
  {...restProps}
/>
