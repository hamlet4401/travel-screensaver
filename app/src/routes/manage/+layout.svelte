<script lang="ts">
	import { navigating } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Onze reizen</title>
</svelte:head>

<main
	aria-busy={navigating.to !== null}
	class="mx-auto flex min-h-dvh max-w-3xl flex-col gap-10 px-4 py-6 sm:py-10"
>
	{@render children()}
</main>

<style>
	:global(:root) {
		color-scheme: light dark;
		background: var(--color-page);
		color: var(--color-ink);
	}
</style>
