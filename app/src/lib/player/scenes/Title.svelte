<!-- @component The world turns to the trip. -->
<script lang="ts">
	import type { TitleScene } from '#lib/story/scene.ts';
	import { fromSpace, middleOf, useCamera } from '../camera.svelte.ts';
	import { useDaylight } from '../daylight.svelte.ts';
	import type { Format } from '#lib/story/format.ts';
	import Sign from '../Sign.svelte';
	import Signs from '../Signs.svelte';

	type Props = { scene: TitleScene; part: number; format: Format };
	let { scene, part, format }: Props = $props();

	useCamera((screen) => fromSpace(scene.area, part, screen));
	useDaylight(
		() => scene.from.utc,
		() => middleOf(scene.area)
	);
</script>

<Signs>
	<!-- The longer the name, the smaller its letters. -->
	<div style:font-size="clamp(3.5rem, {50 / scene.name.length}rem, 6rem)">
		<Sign>{scene.name}</Sign>
	</div>
	<div class="text-2xl"><Sign>{format.days(scene.from, scene.until)}</Sign></div>
</Signs>
