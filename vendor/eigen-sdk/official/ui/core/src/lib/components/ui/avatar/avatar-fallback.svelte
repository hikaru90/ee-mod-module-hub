<script lang="ts">
	import { Avatar as AvatarPrimitive } from "bits-ui";
	import { cn } from "../../../utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: AvatarPrimitive.FallbackProps = $props();
</script>

<AvatarPrimitive.Fallback
	bind:ref
	data-slot="avatar-fallback"
	class={cn(
		"flex size-full items-center justify-center bg-primary/12 font-semibold text-primary type-small group-data-[size=lg]/avatar:type-label group-data-[size=sm]/avatar:text-[0.625rem] group-data-[size=xl]/avatar:text-3xl",
		className
	)}
	{...restProps}
/>
