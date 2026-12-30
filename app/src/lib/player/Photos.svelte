<!-- @component Photos and videos, over the whole screen or next to the map. -->
<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import { fade } from 'svelte/transition';
	import type { MediaScene } from '#lib/story/scene.ts';
	import Caption from './Caption.svelte';
	import type { Format } from '#lib/story/format.ts';
	import Frame from './Frame.svelte';
	import { shareOf } from './photos.ts';
	import { FADE, open, stay } from './transitions.ts';

	type Props = {
		scene: MediaScene;
		map: Map | undefined;
		/** The part of the screen where one photo makes way for another. */
		shared: number;
		back: boolean;
		format: Format;
		onopen: () => void;
	};
	let { scene, map, shared, back, format, onopen }: Props = $props();

	const share = $derived(shareOf(scene));

	function appear(node: HTMLElement) {
		return shared < share ? open(node, spot(node)) : fade(node, { duration: FADE });
	}

	function disappear(node: HTMLElement) {
		return shared < share ? open(node, spot(node)) : stay();
	}

	/** Where the photo was taken, on the stage. */
	function spot({ parentElement }: HTMLElement) {
		const { clientWidth: width, clientHeight: height } = parentElement!;
		const { x, y } = map?.project(scene.position) ?? { x: width / 2, y: height / 2 };

		return { x: Math.min(Math.max(x, 0), width), y: Math.min(Math.max(y, 0), height) };
	}
</script>

<div
	class="absolute inset-y-0 right-0 z-1 flex gap-1 bg-letter"
	style:width="{100 * share}%"
	in:appear|global
	out:disappear|global
	onintroend={onopen}
>
	{#each scene.media as media (media.id)}
		<Frame {media} {back} share={share / scene.media.length} seconds={scene.seconds} />
	{/each}
	{#if share === 1}
		<div class="passing absolute inset-0">
			<Caption place={scene.place} moment={scene.from} left={scene.left} {format} />
		</div>
	{/if}
</div>

<style>
	.passing {
		animation: pass 1s 8s forwards;
	}

	@keyframes pass {
		to {
			opacity: 0;
		}
	}
</style>
