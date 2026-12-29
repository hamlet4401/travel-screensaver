<!-- @component Tells where you are or where you go, and what time it is there. -->
<script lang="ts">
	import type { Moment } from '#lib/story/scene.ts';
	import type { Format } from '#lib/story/format.ts';
	import Sign from './Sign.svelte';

	type Props = { place?: string; moment: Moment; left?: number; format: Format };
	let { place, moment, left, format }: Props = $props();
</script>

<div class="absolute bottom-0 left-0 z-1 flex max-w-1/2 flex-col gap-1 p-[5vmin]">
	{#if place}
		<div class="text-3xl"><Sign pointing={left !== undefined}>{place}</Sign></div>
	{/if}
	<div class="flex gap-1 text-xl tabular-nums">
		<Sign>{format.time(moment)}</Sign>
		{#if left !== undefined}<Sign>{format.distance(left)}</Sign>{/if}
	</div>
</div>
