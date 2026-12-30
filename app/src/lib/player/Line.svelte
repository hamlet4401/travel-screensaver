<!-- @component Ways on the ground. They shine through the houses that stand in front of them. -->
<script lang="ts">
	import type { ExpressionSpecification } from 'maplibre-gl';
	import { GeoJSONSource, LineLayer } from 'svelte-maplibre-gl';
	import type { Position } from '#lib/trip/trip.ts';
	import { HOUSES, NAMES } from './style.ts';

	type Props = {
		routes: Position[][];
		color: { line: ExpressionSpecification; edge: ExpressionSpecification };
		width: number;
	};
	let { routes, color, width }: Props = $props();

	const data = $derived({ type: 'MultiLineString' as const, coordinates: routes });
	const layout = { 'line-cap': 'round', 'line-join': 'round' } as const;
</script>

<GeoJSONSource {data}>
	<LineLayer
		beforeId={HOUSES}
		{layout}
		paint={{ 'line-color': color.edge, 'line-width': 1.4 * width }}
	/>
	<LineLayer beforeId={HOUSES} {layout} paint={{ 'line-color': color.line, 'line-width': width }} />
	<LineLayer
		beforeId={NAMES}
		{layout}
		paint={{ 'line-color': color.line, 'line-width': width, 'line-opacity': 0.3 }}
	/>
</GeoJSONSource>
