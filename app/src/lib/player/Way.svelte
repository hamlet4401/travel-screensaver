<!-- @component The way you are on, with over it what is behind you. -->
<script lang="ts">
	import type { MediaScene, MoveScene } from '#lib/story/scene.ts';
	import Line from './Line.svelte';
	import { AHEAD, BEHIND } from './style.ts';
	import { trackOf } from './track.ts';

	type Props = { scene: MoveScene | MediaScene; gone: number };
	let { scene, gone }: Props = $props();

	const track = $derived(trackOf(scene.route));
	const behind = $derived(track.until(gone));
	const width = $derived(scene.by === 'plane' ? 8 : 11);
</script>

<Line routes={[scene.route]} color={AHEAD} width={0.55 * width} />
<Line routes={[behind]} color={BEHIND} {width} />
