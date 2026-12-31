<!-- @component The map, with the scene that takes place on it. -->
<script module lang="ts">
	import { setWorkerCount, setWorkerUrl } from 'maplibre-gl';
	import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

	setWorkerUrl(workerUrl);
	// One alone falls behind when the camera climbs with a plane.
	setWorkerCount(2);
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
	import type { Format } from '#lib/story/format.ts';
	import type { Scene } from '#lib/story/scene.ts';
	import Dots from './Dots.svelte';
	import Line from './Line.svelte';
	import Beside from './scenes/Beside.svelte';
	import Day from './scenes/Day.svelte';
	import Move from './scenes/Move.svelte';
	import Title from './scenes/Title.svelte';
	import { prepare } from './studio.ts';
	import { createStyle, EARLIER } from './style.ts';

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

	/** From this pixel ratio on you see no jagged edges, and to smooth them takes half of the time of a frame. */
	const SHARP = 1.5;

	/** The ways that are behind you. Flights only while you fly, because from close by they make no sense. */
	const travelled = $derived.by(() => {
		const { route: current, by } = { route: undefined, by: undefined, ...scenes.at(index) };
		const routes = scenes
			.slice(0, index)
			.filter((scene) => scene.type === 'move')
			.filter((move) => move.route !== current && (by === 'plane' || move.by !== 'plane'))
			.map(({ route }) => route);

		return [...new Set(routes)];
	});
	/** Where the photos before and after this scene were taken. */
	const photographed = $derived(
		[scenes[index - 1], scenes[index + 1]]
			.filter((scene) => scene?.type === 'media')
			.map(({ position }) => position)
	);

	function begin({ target }: MapStyleLoadEvent) {
		const moves = scenes.filter((scene) => scene.type === 'move');
		prepare(new Set(moves.map(({ by }) => by)), target.getPixelRatio());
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

<MapLibre
	class="isolate h-full bg-page font-sans text-ink transition-colors duration-2000"
	style={createStyle(locale)}
	{pixelRatio}
	canvasContextAttributes={{ antialias: pixelRatio < SHARP }}
	interactive={false}
	attributionControl={{ compact: false }}
	autoloadGlobalCss={false}
	onstyle.load={begin}
	onerror={retry}
	onwebglcontextlost={() => location.reload()}
>
	{#if map}
		<Line routes={travelled} color={EARLIER} width={6} />
		<!-- In an each block, a scene that fades out keeps its own words. As a copy, one that comes back starts anew. -->
		{#each scenes.slice(index, index + 1).map((scene) => ({ ...scene })) as scene (scene)}
			{#if scene.type === 'title'}
				<Title {scene} {part} {format} />
			{:else if scene.type === 'day'}
				<Day {scene} {part} {format} />
			{:else if scene.type === 'move'}
				<Move {scene} {part} {format} />
				<Dots positions={photographed} />
			{:else}
				<Beside {scene} {format} />
			{/if}
		{/each}
	{/if}
</MapLibre>

<style>
	:global(.maplibregl-ctrl-attrib) {
		background: none;
		color: var(--color-quiet);
		font-size: 14px;
	}

	:global(.maplibregl-ctrl-attrib a) {
		color: inherit;
	}
</style>
