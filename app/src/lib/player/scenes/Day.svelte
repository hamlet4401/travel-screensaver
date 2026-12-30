<!-- @component A new day, with the places you go to. They come on the map one by one. -->
<script lang="ts">
	import type { Format } from '#lib/story/format.ts';
	import type { DayScene } from '#lib/story/scene.ts';
	import { overview, useCamera } from '../camera.svelte.ts';
	import { useLight } from '../daylight.svelte.ts';
	import Dots from '../Dots.svelte';
	import Label from '../Label.svelte';
	import { isEvening } from '../sun.ts';

	type Props = { scene: DayScene; part: number; format: Format };
	let { scene, part, format }: Props = $props();

	const shown = $derived(Math.ceil(2 * part * scene.places.length));

	useCamera((screen) => overview(scene.area, screen));
	useLight(() => isEvening(scene.from.utc, scene.position));
</script>

<Dots positions={scene.places.slice(0, shown).map(({ position }) => position)} />
<Label title={format.day(scene.from)}>
	<ul class="flex flex-wrap gap-x-8 gap-y-2">
		{#each scene.places as { name, position }, index (position)}
			<li
				class={[
					'flex items-center gap-3 transition-opacity duration-500',
					{ 'opacity-0': index >= shown }
				]}
			>
				<span class="size-4 shrink-0 rounded-full bg-accent"></span>
				{name}
			</li>
		{/each}
	</ul>
</Label>
