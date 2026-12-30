<!-- @component The world turns to the trip. -->
<script lang="ts">
	import type { Format } from '#lib/story/format.ts';
	import type { TitleScene } from '#lib/story/scene.ts';
	import { centerOf, fromSpace, useCamera } from '../camera.svelte.ts';
	import { useLight } from '../daylight.svelte.ts';
	import Label from '../Label.svelte';
	import { isEvening } from '../sun.ts';

	type Props = { scene: TitleScene; part: number; format: Format };
	let { scene, part, format }: Props = $props();

	useCamera((screen) => fromSpace(scene.area, part, screen));
	useLight(() => isEvening(scene.from.utc, centerOf(scene.area)));
</script>

<Label title={scene.name}>{format.days(scene.from, scene.until)}</Label>
