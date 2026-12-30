<!-- @component The map, with the scene that takes place on it. -->
<script module lang="ts">
	import { setWorkerUrl } from 'maplibre-gl';
	import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

	setWorkerUrl(workerUrl);
</script>

<script lang="ts">
	import type {
		ErrorEvent,
		Map,
		MapStyleLoadEvent,
		RasterDEMTileSource,
		VectorTileSource
	} from 'maplibre-gl';
	import { MapLibre } from 'svelte-maplibre-gl';
	import type { Scene } from '#lib/story/scene.ts';
	import Dots from './Dots.svelte';
	import type { Format } from '#lib/story/format.ts';
	import Route from './Route.svelte';
	import Beside from './scenes/Beside.svelte';
	import Day from './scenes/Day.svelte';
	import Move from './scenes/Move.svelte';
	import Title from './scenes/Title.svelte';
	import { createStyle } from './style.ts';

	type Props = {
		scenes: Scene[];
		index: number;
		part: number;
		locale: string;
		format: Format;
		/** How many pixels of the screen go in one of the stage. */
		pixelRatio: number;
		/** There as soon as the map can be used. */
		map: Map | undefined;
		onready: () => void;
	};
	let {
		scenes,
		index,
		part,
		locale,
		format,
		pixelRatio,
		map = $bindable(),
		onready
	}: Props = $props();

	/** What MapLibre tells when something of a source does not come. */
	type SourceError = ErrorEvent & { sourceId?: string; tile?: unknown };
	const RETRY = 60 * 1000;

	const travelled = $derived(scenes.slice(0, index).filter((scene) => scene.type === 'move'));
	/** Where the photos before and after this scene were taken. */
	const photographed = $derived(
		[scenes[index - 1], scenes[index + 1]]
			.filter((scene) => scene?.type === 'media')
			.map(({ position }) => position)
	);
	let em = $state(letterSize());

	function letterSize() {
		return parseFloat(getComputedStyle(document.documentElement).fontSize);
	}

	function begin({ target }: MapStyleLoadEvent) {
		map = target;
		onready();
	}

	/** Asks again for a source that did not come, because a screen can be on before the internet is. */
	function retry({ error, sourceId = '', tile }: SourceError) {
		console.error(error);

		const source = map?.getSource<VectorTileSource | RasterDEMTileSource>(sourceId);
		if (!tile && source?.url) setTimeout(() => source.setUrl(source.url), RETRY);
	}
</script>

<svelte:window onresize={() => (em = letterSize())} />

<MapLibre
	class="isolate h-full font-sans text-base"
	style={createStyle(locale)}
	{pixelRatio}
	globalState={{ em }}
	interactive={false}
	attributionControl={{ compact: false }}
	autoloadGlobalCss={false}
	onstyle.load={begin}
	onerror={retry}
	onwebglcontextlost={() => location.reload()}
>
	{#if map}
		<Route moves={travelled} />
		<!-- In an each block, a scene that fades out keeps its own signs. -->
		{#each scenes.slice(index, index + 1) as scene (scene)}
			{#if scene.type === 'title'}
				<Title {scene} {part} {format} />
			{:else if scene.type === 'day'}
				<Day {scene} {part} {format} />
			{:else if scene.type === 'move'}
				<Move {scene} {part} {format} />
				<Dots positions={photographed} />
			{:else}
				<Beside {scene} {part} {format} />
			{/if}
		{/each}
	{/if}
</MapLibre>

<style>
	:global(.maplibregl-ctrl-attrib) {
		background: none;
		color: var(--color-letter);
		font-size: 0.5rem;
		text-shadow:
			0 0 0.2em var(--color-sign),
			0 0 0.4em var(--color-sign);
	}

	:global(.maplibregl-ctrl-attrib a) {
		color: inherit;
	}
</style>
