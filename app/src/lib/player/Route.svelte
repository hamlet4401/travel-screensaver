<!-- @component The red line of the ways you went. A part tells how far you are, without it they are behind you. -->
<script lang="ts">
	import { GeoJSONSource, LineLayer } from 'svelte-maplibre-gl';
	import type { MoveScene } from '#lib/story/scene.ts';
	import { RUNWAY } from './camera.svelte.ts';
	import { em, NAMES, PAST, ROUTE } from './style.ts';

	type Props = { moves: MoveScene[]; part?: number };
	let { moves, part }: Props = $props();

	const isPast = $derived(part === undefined);
	const data = $derived({
		type: 'FeatureCollection' as const,
		features: moves.map(({ by, route }) => ({
			type: 'Feature' as const,
			properties: { by },
			geometry: { type: 'LineString' as const, coordinates: route }
		}))
	});
</script>

<GeoJSONSource {data} lineMetrics>
	<LineLayer
		beforeId={NAMES}
		layout={{ 'line-cap': 'round', 'line-join': 'round' }}
		paint={{
			'line-width': em(isPast ? 0.15 : 0.25),
			'line-gradient': ['step', ['line-progress'], isPast ? PAST : ROUTE, part ?? 1, 'transparent'],
			// A flight can only be seen from high up.
			'line-opacity': [
				'interpolate',
				['linear'],
				['zoom'],
				RUNWAY,
				1,
				RUNWAY + 1,
				['match', ['get', 'by'], 'plane', 0, 1]
			]
		}}
	/>
</GeoJSONSource>
