/** Makes the first version of a trip out of an album, a map and a Timeline. */
import { coordAll, distance, greatCircle } from '@turf/turf';
import { readMap, type Pin } from '#lib/sources/google-my-maps.ts';
import { readAlbum } from '#lib/sources/google-photos.ts';
import { readTimeline, type Period, type Sighting } from '#lib/sources/google-timeline.ts';
import { followRoads } from '#lib/sources/valhalla.ts';
import type { Media } from './album.ts';
import type { Position, Trip, Vehicle } from './trip.ts';

const AT_PIN = 0.075;
const AROUND_PIN = 1;
const PASSING_BY = 15 * 60 * 1000;
const AROUND_ALBUM = 2 * 24 * 60 * 60 * 1000;

/** What stands in front of the name of an album, such as `2026-01-01_2026-01-07_`. */
const DATES = /^\d{4}[\d\s_-]*(?=\p{L})/u;

/** A piece of the Timeline: a ride, being around a pin, or neither. */
type Stretch = { by?: Vehicle; pin?: Pin; path: Sighting[] };

export async function importTrip(albumLink: string, mapLink: string, timelineFile: string) {
	const [{ title, media }, pins] = await Promise.all([readAlbum(albumLink), readMap(mapLink)]);
	const taken = media.map((item) => Date.parse(item.taken));
	const timeline = readTimeline(
		timelineFile,
		Math.min(...taken) - AROUND_ALBUM,
		Math.max(...taken) + AROUND_ALBUM
	);
	const stretches = findStretches(timeline, pins, media);
	if (stretches.length === 0) throw new Error('The Timeline never comes near a pin of the map');

	const trip: Trip = {
		name: title.replace(DATES, ''),
		album: albumLink,
		steps: await toSteps(stretches),
		until: stretches[stretches.length - 1].path.at(-1)!.time
	};
	const unseen = pins.filter((pin) => !stretches.some((stretch) => stretch.pin === pin));

	return { trip, unseen: unseen.map(({ name }) => name) };
}

/** From the first pin to the last, so home and the way from and to it stay out. */
export function findStretches(timeline: Period[], pins: Pin[], media: Media[]) {
	const located = timeline.flatMap((period) => locate(period, pins, media));
	const first = located.findIndex(({ pin }) => pin);
	const last = located.findLastIndex(({ pin }) => pin);
	const all = join(located.slice(first, last + 1));

	return join(
		all.map((stretch, index) => (isPassingBy(all, index, media) ? { path: stretch.path } : stretch))
	);
}

function locate({ type, path }: Period, pins: Pin[], media: Media[]): Stretch[] {
	const onRoute = pins.filter((pin) => pin.onRoute);

	if (type === 'visit') {
		const [{ position }] = path;
		return [
			{ pin: nearest(position, pins, AT_PIN) ?? nearest(position, onRoute, AROUND_PIN), path }
		];
	}
	if (type !== 'walk') return [{ by: type, path }];

	const [start, end] = [path[0], path[path.length - 1]].map(({ time }) => Date.parse(time));
	const photos = media
		.filter(({ taken }) => Date.parse(taken) > start && Date.parse(taken) < end)
		.flatMap(({ taken, position }) => (position ? [{ time: taken, position }] : []));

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

/** Walking on without reaching another pin still belongs to the same stop. */
function join(stretches: Stretch[]) {
	const joined: Stretch[] = [];
	for (const { by, pin, path } of stretches) {
		const last = joined.at(-1);
		if (last && !last.by && !by && (!last.pin || !pin || last.pin === pin)) {
			last.pin ??= pin;
			last.path.push(...path);
		} else {
			joined.push({ by, pin, path: [...path] });
		}
	}
	return joined;
}

/** Walking past a pin, between two other stops, without taking a photo. */
function isPassingBy(stretches: Stretch[], index: number, media: Media[]) {
	const [before, stretch, after] = [index - 1, index, index + 1].map((at) => stretches[at]);
	if (!before?.pin || !stretch.pin || !after?.pin) return false;

	const from = Date.parse(stretch.path[0].time);
	const until = Date.parse(after.path[0].time);
	return (
		until - from < PASSING_BY &&
		!media.some(({ taken }) => Date.parse(taken) >= from && Date.parse(taken) < until)
	);
}

/** Each step starts where the one before ended. */
async function toSteps(stretches: Stretch[]) {
	const steps: Trip['steps'] = [];
	for (const [index, { by, pin, path }] of stretches.entries()) {
		const start = stretches[index - 1]?.path.slice(-1) ?? [];
		const positions = [...start, ...path].map(({ position }) => position);
		const from = path[0].time;

		if (by) steps.push({ type: 'ride', by, from, route: await rideRoute(by, positions) });
		if (pin) {
			const { name, position } = pin;
			steps.push({ type: 'stop', name, position, from, route: await walkRoute(positions) });
		}
	}
	return steps;
}

async function rideRoute(by: Vehicle, positions: Position[]) {
	switch (by) {
		case 'plane':
			return coordAll(greatCircle(positions[0], positions[positions.length - 1])) as Position[];
		case 'bus':
			return followRoads(positions, 'bus');
		case 'car':
			return followRoads(positions, 'auto');
		case 'bike':
			return followRoads(positions, 'bicycle');
		case 'motorbike':
			return followRoads(positions, 'motorcycle');
		default:
			return positions;
	}
}

async function walkRoute(positions: Position[]) {
	const moves = positions.filter(
		(position, index) => index === 0 || distance(position, positions[index - 1]) > 0
	);
	return moves.length > 1 ? followRoads(moves, 'pedestrian') : [];
}
