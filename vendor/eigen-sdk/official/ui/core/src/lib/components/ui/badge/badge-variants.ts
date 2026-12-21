import { type VariantProps, tv } from 'tailwind-variants'

/**
 * The one chip / pill / tag / count (owner 2026-12-21, docs/design-system.md › The kit): one height
 * (--control-h-xs, 24px, so it lines up with xs buttons), flex items-center so words, icon and dot share one
 * centre line, a 12px icon. Never a size, padding or text class on top; a different look is a `variant`.
 * `dot` (badge.svelte) puts the status dot in front. The old `.chip` CSS classes are retired (kit-rules flags
 * them; the CSS stays only while released module bundles still use it): every chip is a Badge.
 */
export const badgeVariants = tv({
  base: 'h-(--control-h-xs) gap-1.5 rounded-full border border-transparent px-2.5 font-mono text-xs leading-none font-normal whitespace-nowrap tabular-nums transition-all has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 has-[>[data-slot=avatar]:first-child]:pl-0.5 [&>svg]:size-(--icon-xs)! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none',
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
      secondary: 'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
      /** The quiet wash chip (counts, tags on a card). */
      muted: 'bg-muted text-muted-foreground [a]:hover:text-foreground',
      destructive:
        'bg-destructive/10 [a]:hover:bg-destructive/20 focus-visible:ring-destructive text-destructive dark:bg-destructive/20',
      outline: 'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
      ghost: 'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
      link: 'text-primary underline-offset-4 hover:underline',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export type BadgeVariant = VariantProps<typeof badgeVariants>['variant']
/** The status dot's colours: on/live (success), wait (coral), off (muted), bad (destructive). */
export type BadgeDot = 'on' | 'wait' | 'off' | 'bad'
