<!-- @component You on the map, with how you travel. -->
<script lang="ts">
	import Bike from '@lucide/svelte/icons/bike';
	import Bus from '@lucide/svelte/icons/bus';
	import Car from '@lucide/svelte/icons/car';
	import Footprints from '@lucide/svelte/icons/footprints';
	import Motorbike from '@lucide/svelte/icons/motorbike';
	import Plane from '@lucide/svelte/icons/plane';
	import Ship from '@lucide/svelte/icons/ship';
	import TrainFrontTunnel from '@lucide/svelte/icons/train-front-tunnel';
	import TrainFront from '@lucide/svelte/icons/train-front';
	import TramFront from '@lucide/svelte/icons/tram-front';
	import { Marker } from 'svelte-maplibre-gl';
	import type { MoveScene } from '#lib/story/scene.ts';
	import type { Position } from '#lib/trip/trip.ts';

	type Props = { by: MoveScene['by']; position: Position; course: number };
	let { by, position, course }: Props = $props();

	const ICONS = {
		plane: Plane,
		bus: Bus,
		car: Car,
		train: TrainFront,
		tram: TramFront,
		metro: TrainFrontTunnel,
		ferry: Ship,
		bike: Bike,
		motorbike: Motorbike,
		foot: Footprints
	};
	const Icon = $derived(ICONS[by]);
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
		<div class="rounded-full border-2 border-letter bg-sign p-2 text-letter">
			<Icon class="size-6" />
		</div>
	{/snippet}
</Marker>
