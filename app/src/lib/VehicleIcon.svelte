<!-- @component How you travel. -->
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
	import type { Vehicle } from '#lib/trip/trip.ts';

	type Props = { by: Vehicle | 'foot'; class: string };
	let { by, ...rest }: Props = $props();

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

<Icon {...rest} />
