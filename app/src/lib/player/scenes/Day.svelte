<!-- @component A new day: a signpost with the places you go to, which come on the map one by one. -->
<script lang="ts">
	import type { DayScene } from '#lib/story/scene.ts';
	import { overview, useCamera } from '../camera.svelte.ts';
	import { useDaylight } from '../daylight.svelte.ts';
	import Dots from '../Dots.svelte';
	import type { Format } from '#lib/story/format.ts';
	import Sign from '../Sign.svelte';
	import Signs from '../Signs.svelte';

	type Props = { scene: DayScene; part: number; format: Format };
	let { scene, part, format }: Props = $props();

	const shown = $derived(Math.ceil(2 * part * scene.places.length));

	useCamera((screen) => overview(scene.area, screen));
	useDaylight(
		() => scene.from.utc,
		() => scene.position
	);
</script>

<Dots positions={scene.places.slice(0, shown).map(({ position }) => position)} />
<Signs>
	<div class="text-4xl"><Sign>{format.day(scene.from)}</Sign></div>
	<!-- The more places, the smaller their letters, so that all of them fit. -->
	<div
		class="flex flex-col gap-[0.2em]"
		style:font-size="min(1.25rem, {324 / scene.places.length}px)"
	>
		{#each scene.places as { name, position }, index (position)}
			<div class={['transition-opacity duration-500', { 'opacity-0': index >= shown }]}>
				<Sign pointing>{name}</Sign>
			</div>
		{/each}
	</div>
</Signs>
