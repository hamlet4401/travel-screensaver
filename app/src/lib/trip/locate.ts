/** Finds the pins you were at, for each piece of the Timeline. */
import { distance } from '@turf/turf';
import type { Pin } from '#lib/sources/google-my-maps.ts';
import type { Period, Sighting } from '#lib/sources/google-timeline.ts';
import { takenBetween, type Media } from './album.ts';
import { addSeconds, type Position, type Vehicle } from './trip.ts';

/** In kilometres. */
const AT_PIN = 0.075;
const AROUND_PIN = 1;

/** A GPS error sends the path this much further than the straight way, in times and in kilometres. */
const DETOUR = { times: 2.5, extra: 0.3 };

/** In kilometres per hour, nobody walks faster. */
const WALKING = 8;

const HOUR = 60 * 60 * 1000;

/** When nothing shows that you were still there, you went back to where the visit is. */
const GONE = 15 * 60 * 1000;

/** A ride, being around a pin, or neither. You can have walked there, also when it was far. */
export type Stretch = { by?: Vehicle; pin?: Pin; path: Sighting[]; isWalked?: boolean };

export function locate({ type, path }: Period, pins: Pin[], media: Media[]): Stretch[] {
	if (type !== 'visit' && type !== 'walk') return [{ by: type, path }];

	const photos = takenBetween(media, path[0].time, path[path.length - 1].time).flatMap(
		({ taken, position }) => (position ? [{ time: taken, position }] : [])
	);
	if (type === 'visit') return locateVisit(path, photos, pins);

	const sightings = withoutDetours(inOrder([...path, ...photos]), media);
	return sightings.map((sighting, index) => ({
		pin: nearest(sighting.position, pins.filter(isOnRoute), AROUND_PIN),
		path: [sighting],
		isWalked: index > 0 && speed(sightings[index - 1], sighting) <= WALKING
	}));
}

/**
 * Leaves out where the phone was wrong: on a ride when it is back at once, on foot when nobody walks
 * that fast. A photo always counts.
 */
export function withoutDetours(path: Sighting[], media: Media[], by?: Vehicle) {
	const kept: Sighting[] = [];
	path.forEach((sighting, index) => {
		const before = kept.at(-1);
		const later = path
			.slice(index + 1)
			.filter(({ position }) => distance(position, sighting.position) > 0);
		const isPhoto = media.some(({ taken }) => taken === sighting.time);

		const isWrong = later.some((after, at) => {
			if (!before || isPhoto || !isDetour(before, sighting, after)) return false;
			return by ? at === 0 : Math.max(speed(before, sighting), speed(sighting, after)) > WALKING;
		});
		if (!isWrong) kept.push(sighting);
	});
	return kept;
}

function isDetour(before: Sighting, { position }: Sighting, after: Sighting) {
	const straight = distance(before.position, after.position);
	const way = distance(before.position, position) + distance(position, after.position);
	return way > DETOUR.times * straight && way - straight > DETOUR.extra;
}

function speed(one: Sighting, other: Sighting) {
	const hours = (Date.parse(other.time) - Date.parse(one.time)) / HOUR;
	return distance(one.position, other.position) / hours;
}

/** A visit has one place, but a photo or a point of the Timeline can show that you were at another pin. */
function locateVisit(path: Sighting[], photos: Sighting[], pins: Pin[]): Stretch[] {
	const [{ position: center }] = path;
	const pin = nearest(center, pins, AT_PIN) ?? nearest(center, pins.filter(isOnRoute), AROUND_PIN);
	const visited: Spot = { pin, position: center };
	const others = pins.filter((other) => other !== pin);
	const spots = [visited, ...others.map((other) => ({ pin: other, position: other.position }))];

	/** The phone is wrong when it was at none of them. */
	const points = path.filter(({ position }) => nearest(position, spots, AT_PIN));

	let last = visited;
	const seen = inOrder([...points, ...photos]).map(({ time, position }) => {
		const closest = nearest(position, spots, AT_PIN) ?? visited;
		const [far, close] = [last, closest].map((spot) => distance(spot.position, position));
		if (far > Math.min(AT_PIN, 2 * close)) last = closest;
		return { time, position, spot: last };
	});

	return seen.flatMap(({ time, position, spot }, index): Stretch[] => {
		const isThere = distance(spot.position, position) < AT_PIN;
		const at = isThere ? spot.position : position;
		const stretch = { pin: spot.pin, path: [{ time, position: at }] };
		const next = seen[index + 1];
		const isGone = next && next.spot !== spot && Date.parse(next.time) - Date.parse(time) > GONE;
		// A guessed ride back starts one second before it.
		const back = { pin, path: [{ time: addSeconds(time, 2), position: at }] };
		return isGone ? [stretch, back] : [stretch];
	});
}

type Spot = { pin?: Pin; position: Position };

function nearest<T extends { position: Position }>(position: Position, spots: T[], reach: number) {
	const far = (spot: T) => distance(spot.position, position);
	const [spot] = spots.toSorted((one, other) => far(one) - far(other));

	return spot && far(spot) < reach ? spot : undefined;
}

function isOnRoute({ onRoute }: Pin) {
	return onRoute;
}

function inOrder(sightings: Sighting[]) {
	return sightings.toSorted((one, other) => Date.parse(one.time) - Date.parse(other.time));
}
