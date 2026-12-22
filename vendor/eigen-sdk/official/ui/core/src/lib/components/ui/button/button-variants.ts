import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements'
import { type VariantProps, tv } from 'tailwind-variants'
import { type WithElementRef } from '../../../utils.js'

// text-start (owner 2026-12-22, Messages' rows): a <button> centres its text by default, so a row Button's
// flex-1 label span (justify-start rows: channels, people) put a short name in the middle of the row.
export const buttonVariants = tv({
  base: "focus-visible:ring-ring aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 rounded-(--button-radius) text-xs leading-none font-medium pl-[calc(var(--btn-px)_-_var(--btn-skew,0px))] pr-[calc(var(--btn-px)_+_var(--btn-skew,0px))] has-[>svg:first-child:not([data-icon=inline-end])]:[--btn-skew:3px] has-[>[data-icon=inline-end]]:[--btn-skew:-3px] focus-visible:ring-1 active:not-aria-[haspopup]:translate-y-px aria-invalid:ring-1 [&_svg:not([class*='size-'])]:size-4 group/button inline-flex flex-row shrink-0 cursor-pointer items-center justify-center text-start whitespace-nowrap transition-all outline-hidden select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  variants: {
    variant: {
      // Lit surfaces (owner 2026-12-20, layout.css): default = the ink pill, outline/secondary = the light pill.
      default: 'surface-ink',
      // The one coloured button (owner 2026-12-21): the wish blue on the same lit build — Make a wish and the few
      // actions that must not be missed (Drive's Sort loose files). Never a hand-set bg-* on a Button.
      accent: 'surface-rim bg-accent-wish text-accent-wish-foreground hover:bg-accent-wish/90',
      outline: 'surface-light',
      secondary: 'surface-light',
      ghost:
        'hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 aria-expanded:bg-muted aria-expanded:text-foreground',
      destructive:
        // Same tints in both modes (/10, hover /20): the strongest tint text stays AA on (contrast.ts pairs).
        'surface-rim bg-destructive/10 hover:bg-destructive/20 focus-visible:ring-destructive text-destructive',
      link: 'text-primary underline-offset-4 hover:underline',
      // On an always-dark surface (the call stage, owner 2026-12-21): white on a faint white fill; `aria-pressed`
      // (a toggle that is on — mic off, camera off) turns it solid white. Hang up / leave is `destructive`.
      // The one solid red: ending something live (hang up, leave the call). Everything else destructive is the tint.
      danger: 'surface-rim bg-destructive text-white hover:brightness-95 focus-visible:ring-destructive',
      inverse:
        'bg-white/10 text-white hover:bg-white/20 aria-pressed:bg-white aria-pressed:text-neutral-950 focus-visible:ring-white/60',
    },
    // Rounded, not pill (owner 2026-12-21): --button-radius / --button-radius-xs (layout.css), read at runtime like the heights.
    // Two sizes, app-wide (owner, 2026-12-20): every button is `default`; `xs` only where a
    // full-size button cannot fit (inside a list row, next to a chip, a dense toolbar). xs = 24px,
    // the WCAG 2.2 minimum target. Icon buttons follow the same two steps. No per-button height,
    // padding or text-size classes on top: a different size is a different `size`, never a class.
    // --btn-px is the side padding; with an icon the icon side gives 3px to the text side (owner
    // 2026-12-20: "ample padding on the other side to balance it out"). Icon-only sizes have none.
    // The old sm/lg/icon-sm/icon-lg steps are gone (owner 2026-12-21): every module moved to these four.
    size: {
      // Heights come from the core's --button-h / --button-h-xs (layout.css), so a module bundle built once
      // keeps following the core's two heights. Content never sets the height: the icon is sized to fit.
      default: 'h-(--button-h) gap-1.5 [--btn-px:0.875rem]',
      xs: "h-(--button-h-xs) rounded-(--button-radius-xs) gap-1 [--btn-px:0.625rem] [&_svg:not([class*='size-'])]:size-3",
      icon: 'size-(--button-h) p-0',
      'icon-xs': "size-(--button-h-xs) rounded-(--button-radius-xs) p-0 [&_svg:not([class*='size-'])]:size-3",
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

export type ButtonVariant = VariantProps<typeof buttonVariants>['variant']
/** The two button sizes (see `size` above). */
export const BUTTON_SIZES = ['default', 'xs'] as const
export type ButtonSize = (typeof BUTTON_SIZES)[number] | 'icon' | 'icon-xs'

export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
  WithElementRef<HTMLAnchorAttributes> & {
    variant?: ButtonVariant
    size?: ButtonSize
  }
