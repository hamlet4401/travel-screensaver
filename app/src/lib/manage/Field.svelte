<!-- @component Something to fill in, with its name above it. -->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = HTMLInputAttributes & { label: string; hint?: string };
	let { label, hint, ...rest }: Props = $props();

	const id = $props.id();
</script>

<div class="grid content-start gap-1">
	<label for={id} class="font-semibold">{label}</label>
	<input
		{id}
		aria-describedby={hint && `${id}-hint`}
		class="min-h-11 w-full rounded-lg border border-line bg-page px-3 file:mr-3 file:min-h-11 file:font-semibold"
		{...rest}
	/>
	{#if hint}
		<p id="{id}-hint" class="text-sm text-quiet">{hint}</p>
	{/if}
</div>
