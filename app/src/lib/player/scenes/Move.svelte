<!-- @component You go somewhere, or are there while time passes. -->
<script lang="ts">
	import type { Format } from '#lib/story/format.ts';
	import type { MoveScene } from '#lib/story/scene.ts';
	import { along, near, useCamera } from '../camera.svelte.ts';
	import Caption from '../Caption.svelte';
	import { useLight } from '../daylight.svelte.ts';
	import { journeyOf } from '../journey.ts';
	import { isEvening } from '../sun.ts';
	import Traveller from '../Traveller.svelte';
	import Way from '../Way.svelte';

	type Props = { scene: MoveScene; part: number; format: Format };
	let { scene, part, format }: Props = $props();

	const journey = $derived(journeyOf(scene));
	const spot = $derived(journey.at(part));
	/** The line grows ten times per second and a bit ahead, so that it always ends under the traveller. */
	const drawn = $derived(Math.ceil(part * scene.seconds * 10) / (scene.seconds * 10));
	const moment = $derived({
		utc: scene.from.utc + (scene.until.utc - scene.from.utc) * part,
		offset: part < 1 ? scene.from.offset : scene.until.offset
	});

	useCamera((screen, before) => ({
		...near(spot.zoom, false, screen),
		center: spot.center,
		bearing:
			scene.by === 'foot' ? before + 10 * Math.sin(Math.PI * part) : along(scene.route, before)
	}));
	const light = useLight(() => isEvening(moment.utc, spot.position));
</script>

<Way {scene} gone={journey.at(drawn).gone} />
<Traveller
	by={journey.track.length ? scene.by : 'still'}
	position={spot.position}
	course={spot.course}
	height={spot.height}
	evening={light.current}
/>
<Caption {scene} {moment} {format} />
