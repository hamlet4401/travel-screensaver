<!-- @component You go somewhere, or are there while time passes. -->
<script lang="ts">
	import type { Format } from '#lib/story/format.ts';
	import type { MoveScene } from '#lib/story/scene.ts';
	import { near, useCamera } from '../camera.svelte.ts';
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
	/** The line grows thirty times per second and a bit ahead, so that it always ends under the traveller. */
	const steps = $derived(30 * scene.seconds);
	const drawn = $derived(Math.min(Math.ceil(part * steps) / steps, 1));
	const moment = $derived({
		utc: scene.from.utc + (scene.until.utc - scene.from.utc) * part,
		offset: part < 1 ? scene.from.offset : scene.until.offset
	});

	useCamera((screen) => ({ ...near(spot.zoom, false, screen), center: spot.center }));
	const light = useLight(() => isEvening(moment.utc, spot.position));
</script>

<Way {scene} gone={journey.at(drawn).gone} />
<Traveller by={scene.by} {spot} evening={light.current} />
<Caption {scene} {moment} {format} />
