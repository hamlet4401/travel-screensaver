import { getPosition } from 'suncalc';
import type { Position } from '#lib/trip/trip.ts';

/** How many degrees the sun is above the horizon when the day turns into the evening. */
const LOW = 0;

export function isEvening(time: number, [lng, lat]: Position) {
	return getPosition(new Date(time), lat, lng).altitude < LOW;
}
