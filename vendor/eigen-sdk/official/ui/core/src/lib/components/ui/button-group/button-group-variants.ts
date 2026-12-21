// The variants live in a .ts file so a plain TypeScript import (index.ts, the SDK's UI kit) reaches them.
import { tv, type VariantProps } from "tailwind-variants";

export const buttonGroupVariants = tv({
	base: "rounded-none has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-none group/button-group flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
	variants: {
		orientation: {
			horizontal:
				"[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
			vertical:
				"flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
		},
	},
	defaultVariants: {
		orientation: "horizontal",
	},
});

export type ButtonGroupOrientation = VariantProps<typeof buttonGroupVariants>["orientation"];
