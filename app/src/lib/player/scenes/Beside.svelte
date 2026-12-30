<!-- @component The spot where a photo was taken, on the half of the map next to it. -->
<script lang="ts">
	import type { Format } from '#lib/story/format.ts';
	import type { MediaScene } from '#lib/story/scene.ts';
	import { beside, useCamera } from '../camera.svelte.ts';
	import Caption from '../Caption.svelte';
	import { useDaylight } from '../daylight.svelte.ts';
	import Dots from '../Dots.svelte';

	type Props = { scene: MediaScene; part: number; format: Format };
	let { scene, part, format }: Props = $props();

	useCamera((screen) => beside(scene.position, part, screen));
	useDaylight(
		() => scene.from.utc,
		() => scene.position
	);
</script>

<Dots positions={[scene.position]} />
<div class="absolute inset-y-0 left-0 w-1/2">
	<Caption {scene} moment={scene.from} {format} />
</div>
