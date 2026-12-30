import { getPosition } from 'suncalc';
import { getMapContext } from 'svelte-maplibre-gl';
import type { Position } from '#lib/trip/trip.ts';

/** How many degrees the sun is above the horizon when the day turns into the evening. */
const LOW = 0;

/** Gives the map, and the words on it, the light of a time and a place. */
export function useDaylight(time: () => number, position: () => Position) {
	const context = getMapContext();
	const evening = $derived(isEvening(time(), position()));

	$effect(() => {
		const scheme = evening ? 'dark' : 'light';

		context.waitForStyleLoaded((map) => {
			map.setGlobalStateProperty('evening', evening);
			map.getContainer().style.colorScheme = scheme;
		});
	});
}

function isEvening(time: number, [lng, lat]: Position) {
	return getPosition(new Date(time), lat, lng).altitude < LOW;
}
