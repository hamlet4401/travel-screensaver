<!-- @component Tells where you are or where you go, and what time it is there. -->
<script lang="ts">
	import type { Format } from '#lib/story/format.ts';
	import type { MediaScene, Moment, MoveScene } from '#lib/story/scene.ts';
	import Label from './Label.svelte';

	type Props = { scene: MoveScene | MediaScene; moment: Moment; format: Format };
	let { scene, moment, format }: Props = $props();

	const title = $derived.by(() => {
		if (!scene.place) return 'Onderweg';
		return scene.by === 'foot' ? scene.place : `Naar ${scene.place}`;
	});
</script>

<Label {title}>{format.time(moment)}</Label>
