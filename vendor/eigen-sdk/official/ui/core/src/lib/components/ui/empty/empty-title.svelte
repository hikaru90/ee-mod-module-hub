<script lang="ts">
	import { cn, type WithElementRef } from "../../../utils.js";
	import type { HTMLAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

<!-- An empty state's title is its heading (screen readers jump to it; level 3 like a card's title). -->
<div
	bind:this={ref}
	role="heading"
	aria-level={3}
	data-slot="empty-title"
	class={cn("text-sm font-medium", className)}
	{...restProps}
>
	{@render children?.()}
</div>
