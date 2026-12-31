<!-- @component Plays the scenes of a trip, one after the other. The arrow keys skip through them. -->
<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import { onMount, tick } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { createFormat } from '#lib/story/format.ts';
	import type { Scene } from '#lib/story/scene.ts';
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

	/** How long a scene waits for the map, in milliseconds. With a bad connection it starts without. */
	const PATIENCE = 10_000;

	/** How long a scene takes to get up to speed, and to slow down again. In seconds. */
	const SOFT = 3;

	let map = $state.raw<Map>();
	let isReady = $state(false);
	let index = $derived(start);
	/** The scene on the map. Behind photos that is already the one where the story goes on. */
	let onMap = $derived(findOnMap(start));
	/** Before the first scene, and behind photos, nobody sees the map. */
	const isHidden = $derived(!isReady || onMap > index);
	/** The part of the screen where one photo makes way for the next. */
	let shared = $state(0);

	const progress = new Tween(0);
	const part = $derived(onMap === index ? progress.current : Number(onMap < index));
	const format = $derived(createFormat(locale));

	onMount(stayAwake);

	/** Goes past what comes next while nobody sees it, because drawing something for the first time takes long. */
	async function rehearse() {
		const enough = wait(PATIENCE);
		for (const type of ['day', 'move']) {
			onMap = scenes.findIndex((scene, at) => at >= index && scene.type === type);
			await settle(enough);
		}
		onMap = findOnMap(index);
		void play(index);
	}

	async function play(at: number) {
		const scene = scenes[at];
		shared = Math.min(shareOf(scenes[index]), shareOf(scene));
		index = at;
		if (isOnMap(scene)) onMap = at;
		void progress.set(0, { duration: 0 });
		onplay(at);

		const next = findReady(at + 1);
		if (!isReady || scene.type !== 'media') await settle();
		if (index !== at) return;
		isReady = true;
		await progress.set(1, { duration: scene.seconds * 1000, easing: steady(scene.seconds) });
		if (!isOnMap(scene)) await settle();

		const following = await next;
		if (index !== at) return;
		if (following === undefined) onend();
		else void play(following);
	}

	/** Starts and stops softly, and goes just as fast all the time in between. */
	function steady(seconds: number) {
		const soft = Math.min(SOFT / seconds, 0.5);

		return (time: number) => (time < 0.5 ? gone(time) : 1 - gone(1 - time));

		function gone(time: number) {
			return (time < soft ? time ** 2 / (2 * soft) : time - soft / 2) / (1 - soft);
		}
	}

	/** Until the camera stands still and the map is complete, or until it takes too long. */
	async function settle(enough = wait(PATIENCE)) {
		await tick();
		map?.triggerRepaint();
		await Promise.race([map?.once('idle'), enough]);
	}

	function wait(time: number) {
		return new Promise((resolve) => setTimeout(resolve, time));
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
		if (isReady && target !== undefined && target in scenes) void play(target);
	}

	/** Keeps the screen on, if the device allows it, until the page goes out of sight. */
	function stayAwake() {
		if (document.visibilityState !== 'visible') return;
		navigator.wakeLock?.request('screen').catch(console.warn);
	}
</script>

<svelte:window bind:innerWidth bind:innerHeight bind:devicePixelRatio onkeydown={skip} />
<svelte:document onvisibilitychange={stayAwake} />

<div class="h-dvh cursor-none overflow-hidden">
	<div
		class="@container relative origin-top-left"
		style:width="{innerWidth / scale}px"
		style:height="{innerHeight / scale}px"
		style:scale
	>
		<div class={['h-full', isHidden ? 'invisible opacity-0' : 'transition-opacity duration-1500']}>
			<TripMap
				bind:map
				{scenes}
				index={onMap}
				{part}
				{locale}
				{format}
				pixelRatio={devicePixelRatio * scale}
				onready={() => void rehearse()}
			/>
		</div>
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
