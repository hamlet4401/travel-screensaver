<!-- @component The spot where a photo was taken, on the half of the map next to it. -->
<script lang="ts">
	import type { Format } from '#lib/story/format.ts';
	import type { MediaScene } from '#lib/story/scene.ts';
	import { near, useCamera } from '../camera.svelte.ts';
	import Caption from '../Caption.svelte';
	import { useLight } from '../daylight.svelte.ts';
	import Dots from '../Dots.svelte';
	import { journeyOf } from '../journey.ts';
	import { isEvening } from '../sun.ts';
	import Way from '../Way.svelte';

	type Props = { scene: MediaScene; format: Format };
	let { scene, format }: Props = $props();

	const spot = $derived(journeyOf(scene).at(0));

	useCamera((screen, before) => ({
		...near(spot.zoom, true, screen),
		center: scene.position,
		bearing: before
	}));
	useLight(() => isEvening(scene.from.utc, scene.position));
</script>

<Way {scene} gone={spot.gone} />
<Dots positions={[scene.position]} />
<div class="@container absolute inset-y-0 left-0 w-1/2">
	<Caption {scene} moment={scene.from} {format} />
</div>
