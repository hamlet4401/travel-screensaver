<!-- @component You on the map, with how you travel. -->
<script lang="ts">
	import { Marker } from 'svelte-maplibre-gl';
	import VehicleIcon from '#lib/VehicleIcon.svelte';
	import type { MoveScene } from '#lib/story/scene.ts';
	import type { Position } from '#lib/trip/trip.ts';

	type Props = { by: MoveScene['by']; position: Position; course: number };
	let { by, position, course }: Props = $props();
</script>

<!-- Only the plane is drawn from above, with its nose to the upper right. -->
<Marker
	lnglat={position}
	rotation={by === 'plane' ? course - 45 : 0}
	rotationAlignment={by === 'plane' ? 'map' : 'viewport'}
	pitchAlignment="viewport"
	subpixelPositioning
>
	{#snippet content()}
		<div class="rounded-full border-4 border-white bg-accent p-3 text-white">
			<VehicleIcon {by} class="size-9" />
		</div>
	{/snippet}
</Marker>
