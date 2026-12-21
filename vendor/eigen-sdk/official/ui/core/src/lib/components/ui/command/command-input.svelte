<script lang="ts">
	import { Command as CommandPrimitive } from "bits-ui";
	import * as InputGroup from "../input-group/index.js";
	import SearchIcon from '@lucide/svelte/icons/search';
	import { cn } from "../../../utils.js";

	let {
		ref = $bindable(null),
		class: className,
		value = $bindable(""),
		...restProps
	}: Omit<CommandPrimitive.InputProps, "ref"> & { ref?: HTMLInputElement | null } = $props();
</script>

<div data-slot="command-input-wrapper" class="border-b p-1.5">
	<!-- The kit search look (owner 2026-12-21): card fill on the buttons' rim and corners. -->
	<InputGroup.Root class="surface-rim bg-card dark:bg-card h-8 rounded-md border-none *:data-[slot=input-group-addon]:pl-3!">
		<CommandPrimitive.Input
			{value}
			data-slot="command-input"
			class={cn(
				"w-full text-sm disabled:cursor-not-allowed disabled:opacity-50",
				className
			)}
			{...restProps}
		>
			{#snippet child({ props })}
				<InputGroup.Input {...props} bind:value bind:ref />
			{/snippet}
		</CommandPrimitive.Input>
		<InputGroup.Addon>
			<SearchIcon class="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
		</InputGroup.Addon>
	</InputGroup.Root>
</div>
