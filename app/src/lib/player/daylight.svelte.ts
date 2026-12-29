import { getPosition } from 'suncalc';
import { getMapContext } from 'svelte-maplibre-gl';
import type { Position } from '#lib/trip/trip.ts';

/** How many degrees the sun is above the horizon when the night ends and when it is fully day. */
const NIGHT = -8;
const DAY = 6;

/** In steps, so that the map does not have to change its colours all the time. */
const STEPS = 20;

/** Gives the map the light of a time and a place. */
export function useDaylight(time: () => number, position: () => Position) {
	const context = getMapContext();
	const daylight = $derived(daylightAt(time(), position()));
	const sun = $derived(sunAt(time()));

	$effect(() => show('daylight', daylight));
	$effect(() => show('sun', sun));

	function show(name: string, value: unknown) {
		context.waitForStyleLoaded((map) => map.setGlobalStateProperty(name, value));
	}
}

/** How light it is, from 0 at night to 1 by day. */
function daylightAt(time: number, [lng, lat]: Position) {
	const { altitude } = getPosition(new Date(time), lat, lng);
	const light = (altitude - NIGHT) / (DAY - NIGHT);

	return Math.round(Math.min(Math.max(light, 0), 1) * STEPS) / STEPS;
}

/** Where the sun is as seen from the zero point of the globe, which MapLibre turns upside down. */
function sunAt(time: number) {
	const { azimuth, altitude } = getPosition(new Date(time), 0, 0);

	return [1, Math.round(180 - azimuth), Math.round(90 + altitude)];
}
