<!-- @component Plays the scenes of a trip, one after the other. The arrow keys skip through them. -->
<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import { onMount } from 'svelte';
	import { sineInOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import type { Scene } from '#lib/story/scene.ts';
	import { APPROACH } from './camera.svelte.ts';
	import { createFormat } from '#lib/story/format.ts';
	import { isOnMap, loadImages, shareOf } from './photos.ts';
	import Photos from './Photos.svelte';
	import TripMap from './TripMap.svelte';

	type Props = {
		scenes: Scene[];
		locale: string;
		start: number;
		onplay: (index: number) => void;
		onend: () => void;
	};
	let { scenes, locale, start, onplay, onend }: Props = $props();

	/** The shorter side of the stage, in pixels. Everything is made for it, and then fitted to the screen. */
	const STAGE = 1080;
	let innerWidth = $state(0);
	let innerHeight = $state(0);
	let devicePixelRatio = $state(1);
	const scale = $derived(Math.min(innerWidth, innerHeight) / STAGE);

	let map = $state.raw<Map>();
	let index = $derived(start);
	/** The scene on the map. Behind photos that is already the one where the story goes on. */
	let onMap = $derived(findOnMap(start));
	/** The part of the screen where one photo makes way for the next. */
	let shared = $state(0);

	const progress = new Tween(0, { easing: sineInOut });
	const part = $derived(onMap === index ? progress.current : Number(onMap < index));
	const format = $derived(createFormat(locale));

	onMount(stayAwake);

	async function play(at: number) {
		const scene = scenes[at];
		const approach = isOnMap(scene) ? APPROACH : 0;
		shared = Math.min(shareOf(scenes[index]), shareOf(scene));
		index = at;
		if (isOnMap(scene)) onMap = at;
		onplay(at);

		const next = findReady(at + 1);
		void progress.set(0, { duration: 0 });
		await progress.set(1, {
			delay: approach * 1000,
			duration: (scene.seconds - approach) * 1000
		});

		const following = await next;
		if (index !== at) return;
		if (following === undefined) onend();
		else void play(following);
	}

	/** The first scene from here that can be shown. Photos that do not load are left out. */
	async function findReady(from: number) {
		for (let at = from; at < scenes.length; at++) {
			if (await loadImages(scenes[at])) return at;
		}
	}

	function findOnMap(from: number) {
		return scenes.findIndex((scene, at) => at >= from && isOnMap(scene));
	}

	function skip({ key }: KeyboardEvent) {
		const target = {
			ArrowLeft: index - 1,
			ArrowRight: index + 1,
			ArrowUp: scenes.findLastIndex((scene, at) => at < index && isOnMap(scene)),
			ArrowDown: findOnMap(index + 1)
		}[key];
		if (target !== undefined && target in scenes) void play(target);
	}

	/** Keeps the screen on, if the device allows it, until the page goes out of sight. */
	function stayAwake() {
		if (document.visibilityState !== 'visible') return;
		navigator.wakeLock?.request('screen').catch(console.warn);
	}
</script>

<svelte:window bind:innerWidth bind:innerHeight bind:devicePixelRatio onkeydown={skip} />
<svelte:document onvisibilitychange={stayAwake} />

<div class="h-dvh cursor-none overflow-hidden bg-black">
	<div
		class="relative origin-top-left"
		style:width="{innerWidth / scale}px"
		style:height="{innerHeight / scale}px"
		style:scale
	>
		<TripMap
			bind:map
			{scenes}
			index={onMap}
			{part}
			{locale}
			{format}
			pixelRatio={devicePixelRatio * scale}
			onready={() => void play(index)}
		/>
		<!-- In an each block, a scene that fades out keeps its own photos. -->
		{#each scenes.slice(index, index + 1) as scene (scene)}
			{#if scene.type === 'media'}
				<Photos
					{scene}
					{map}
					{shared}
					{format}
					back={index % 2 === 1}
					onopen={() => (onMap = findOnMap(index))}
				/>
			{/if}
		{/each}
	</div>
</div>
