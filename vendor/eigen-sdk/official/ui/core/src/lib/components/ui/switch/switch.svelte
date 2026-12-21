<script lang="ts">
	import { Switch as SwitchPrimitive } from "bits-ui";
	import { cn, type WithoutChildrenOrChild } from "../../../utils.js";

	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		size = "default",
		...restProps
	}: WithoutChildrenOrChild<SwitchPrimitive.RootProps> & {
		size?: "xs" | "sm" | "default";
	} = $props();
</script>

<!--
	Whole pixels only, so the knob sits sharp and centred: the track is a flex row (items-center) with a 2px
	inset (p-0.5) and no border; the knob travels track width − 2 × inset − knob.
	default 32×18, knob 14 (travel 14) · sm 24×14, knob 10 (travel 10) · xs 20×12, knob 8 (travel 8).
	On = primary, off = a light grey of the text colour, so the state reads at a glance.
-->
<SwitchPrimitive.Root
	bind:ref
	bind:checked
	data-slot="switch"
	data-size={size}
	class={cn(
		"peer group/switch relative inline-flex shrink-0 flex-row items-center justify-start rounded-full p-0.5 outline-hidden transition-colors",
		"data-checked:bg-primary data-unchecked:bg-foreground/20",
		"focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background group-has-[:focus-visible]/field-label:ring-0",
		"aria-invalid:ring-2 aria-invalid:ring-destructive/40",
		"data-disabled:cursor-not-allowed data-disabled:opacity-50",
		"after:absolute after:-inset-x-3 after:-inset-y-2",
		"data-[size=default]:h-[18px] data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6 data-[size=xs]:h-3 data-[size=xs]:w-5",
		className
	)}
	{...restProps}
>
	<SwitchPrimitive.Thumb
		data-slot="switch-thumb"
		class={cn(
			"pointer-events-none block shrink-0 rounded-full bg-background transition-transform duration-150 dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground",
			"group-data-[size=default]/switch:size-3.5 group-data-[size=sm]/switch:size-2.5 group-data-[size=xs]/switch:size-2",
			"data-unchecked:translate-x-0",
			"group-data-[size=default]/switch:data-checked:translate-x-3.5 group-data-[size=sm]/switch:data-checked:translate-x-2.5 group-data-[size=xs]/switch:data-checked:translate-x-2",
			"rtl:group-data-[size=default]/switch:data-checked:-translate-x-3.5 rtl:group-data-[size=sm]/switch:data-checked:-translate-x-2.5 rtl:group-data-[size=xs]/switch:data-checked:-translate-x-2"
		)}
	/>
</SwitchPrimitive.Root>
