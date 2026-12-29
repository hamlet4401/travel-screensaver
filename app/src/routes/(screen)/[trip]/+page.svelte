<script lang="ts">
	import { resolve } from '$app/paths';
	import Player from '#lib/player/Player.svelte';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();

	// A trip takes hours, so the next time it goes on where it was.
	const key = $derived(`scene of ${params.trip}`);
	const start = $derived(Number(localStorage.getItem(key)));

	function remember(index: number) {
		localStorage.setItem(key, String(index));
	}

	function playNext() {
		localStorage.removeItem(key);
		location.href = resolve('/(screen)/[trip]', { trip: data.next });
	}
</script>

<svelte:head>
	<title>{data.name}</title>
</svelte:head>

<Player
	scenes={data.scenes}
	locale={data.locale}
	start={start < data.scenes.length ? start : 0}
	onplay={remember}
	onend={playNext}
/>
