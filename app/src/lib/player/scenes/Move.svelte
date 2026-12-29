<!-- @component You go somewhere, or are there while time passes. -->
<script lang="ts">
	import type { MoveScene } from '#lib/story/scene.ts';
	import { fly, follow, useCamera } from '../camera.svelte.ts';
	import Caption from '../Caption.svelte';
	import { useDaylight } from '../daylight.svelte.ts';
	import type { Format } from '#lib/story/format.ts';
	import Route from '../Route.svelte';
	import { trackOf } from '../track.ts';
	import Traveller from '../Traveller.svelte';

	type Props = { scene: MoveScene; part: number; format: Format };
	let { scene, part, format }: Props = $props();

	const track = $derived(trackOf(scene.route));
	const position = $derived(track.at(part));
	const moment = $derived({
		utc: scene.from.utc + (scene.until.utc - scene.from.utc) * part,
		offset: part < 1 ? scene.from.offset : scene.until.offset
	});
	const left = $derived(scene.left + track.kilometres * (1 - part));

	useCamera((screen) =>
		scene.by === 'plane'
			? fly(track, part, scene.seconds, left / (scene.whole || 1), screen)
			: follow(track, part, scene.seconds, screen)
	);
	useDaylight(
		() => moment.utc,
		() => position
	);
</script>

{#if track.length > 0}
	<Route moves={[scene]} {part} />
{/if}
<Traveller by={scene.by} {position} course={track.course(part)} />
<Caption place={scene.place} {moment} left={scene.by === 'foot' ? undefined : left} {format} />
