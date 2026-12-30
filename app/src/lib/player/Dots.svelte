<!-- @component Places on the map. The names on the map stay clear of them. -->
<script lang="ts">
	import { CircleLayer, GeoJSONSource, SymbolLayer } from 'svelte-maplibre-gl';
	import type { Position } from '#lib/trip/trip.ts';
	import { FONT, NAMES, TRAVELLED } from './style.ts';

	type Props = { positions: Position[] };
	let { positions }: Props = $props();

	const data = $derived({ type: 'MultiPoint' as const, coordinates: positions });
</script>

<GeoJSONSource {data}>
	<CircleLayer
		beforeId={NAMES}
		paint={{
			'circle-color': TRAVELLED,
			'circle-radius': 10,
			'circle-stroke-color': 'white',
			'circle-stroke-width': 5
		}}
	/>
	<!-- Only letters keep other letters away, so each dot has one that you do not see. -->
	<SymbolLayer
		layout={{
			'text-field': 'O',
			'text-font': [FONT],
			'text-size': 26,
			'text-allow-overlap': true
		}}
		paint={{ 'text-opacity': 0 }}
	/>
</GeoJSONSource>
