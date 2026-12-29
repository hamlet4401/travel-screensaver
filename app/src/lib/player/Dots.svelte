<!-- @component Places on the map. The names on the map stay clear of them. -->
<script lang="ts">
	import { CircleLayer, GeoJSONSource, SymbolLayer } from 'svelte-maplibre-gl';
	import type { Position } from '#lib/trip/trip.ts';
	import { em, FONT, NAMES, ROUTE } from './style.ts';

	type Props = { positions: Position[] };
	let { positions }: Props = $props();

	const data = $derived({ type: 'MultiPoint' as const, coordinates: positions });
</script>

<GeoJSONSource {data}>
	<CircleLayer
		beforeId={NAMES}
		paint={{
			'circle-color': ROUTE,
			'circle-radius': em(0.4),
			'circle-stroke-color': 'white',
			'circle-stroke-width': em(0.15)
		}}
	/>
	<!-- Only letters keep other letters away, so each dot has one that you do not see. -->
	<SymbolLayer
		layout={{
			'text-field': 'O',
			'text-font': [FONT],
			'text-size': em(1.1),
			'text-allow-overlap': true
		}}
		paint={{ 'text-opacity': 0 }}
	/>
</GeoJSONSource>
