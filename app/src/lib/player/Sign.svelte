<!-- @component A plate like the brown signs along the road, with a point when it shows the way. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = { pointing?: boolean; children: Snippet };
	let { pointing = false, children }: Props = $props();

	let width = $state(0);
	let height = $state(0);
	const point = $derived(pointing ? height / 2 : 0);
	const outline = $derived(`M0 0H${width}L${width + point} ${height / 2}L${width} ${height}H0Z`);
</script>

<div
	class="relative isolate w-fit border-[0.4em] border-transparent px-[0.3em] py-[0.1em] leading-tight font-semibold text-letter"
	bind:clientWidth={width}
	bind:clientHeight={height}
>
	<svg
		class="absolute inset-0 -z-10 size-full overflow-visible"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d={outline} class="fill-sign stroke-sign stroke-[0.8em]" />
		<path d={outline} class="fill-sign stroke-letter stroke-[0.66em]" />
		<path d={outline} class="fill-sign stroke-sign stroke-[0.54em]" />
	</svg>
	{@render children()}
</div>
