<!-- @component Says what went wrong and goes on after a minute, because nobody sits at the screen. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Sign from '#lib/player/Sign.svelte';
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();
</script>

<svelte:head>
	<meta
		http-equiv="refresh"
		content="60; url={resolve(`/(screen)?after=${page.params.trip ?? ''}`)}"
	/>
</svelte:head>

<main class="grid h-dvh place-content-center bg-black p-[5vmin] text-xl">
	<Sign>{error.message}</Sign>
</main>
