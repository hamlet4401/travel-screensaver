<!-- @component A part of a page with its title. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = { title: string; hint?: string; children: Snippet };
	let { title, hint, children }: Props = $props();
</script>

<section class="grid gap-4">
	<div class="grid gap-1">
		<h2 class="text-xl font-semibold">{title}</h2>
		{#if hint}
			<p class="max-w-prose text-quiet">{hint}</p>
		{/if}
	</div>
	{@render children()}
</section>
