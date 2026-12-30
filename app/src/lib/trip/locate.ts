/** Finds the pins you were at, for each piece of the Timeline. */
import { distance } from '@turf/turf';
import type { Pin } from '#lib/sources/google-my-maps.ts';
import type { Period, Sighting } from '#lib/sources/google-timeline.ts';
import { takenBetween, type Media } from './album.ts';
import type { Position, Vehicle } from './trip.ts';

/** In kilometres. */
const AT_PIN = 0.075;
const AROUND_PIN = 1;

/** A ride, being around a pin, or neither. */
export type Stretch = { by?: Vehicle; pin?: Pin; path: Sighting[] };

export function locate({ type, path }: Period, pins: Pin[], media: Media[]): Stretch[] {
	const onRoute = pins.filter((pin) => pin.onRoute);

	if (type === 'visit') {
		const [{ position }] = path;
		return [
			{ pin: nearest(position, pins, AT_PIN) ?? nearest(position, onRoute, AROUND_PIN), path }
		];
	}
	if (type !== 'walk') return [{ by: type, path }];

	const photos = takenBetween(media, path[0].time, path[path.length - 1].time).flatMap(
		({ taken, position }) => (position ? [{ time: taken, position }] : [])
	);

	return [...path, ...photos]
		.toSorted((one, other) => Date.parse(one.time) - Date.parse(other.time))
		.map((sighting) => ({
			pin: nearest(sighting.position, onRoute, AROUND_PIN),
			path: [sighting]
		}));
}

function nearest(position: Position, pins: Pin[], reach: number) {
	const far = (pin: Pin) => distance(pin.position, position);
	const [pin] = pins.toSorted((one, other) => far(one) - far(other));

	return pin && far(pin) < reach ? pin : undefined;
}
