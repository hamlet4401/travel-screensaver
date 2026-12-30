/** Makes the first version of a trip out of an album, a map and a Timeline. */
import { error } from '@sveltejs/kit';
import type { Pin } from '#lib/sources/google-my-maps.ts';
import type { Period } from '#lib/sources/google-timeline.ts';
import { takenBetween, type Album, type Media } from './album.ts';
import { connect, isAt } from './connect.ts';
import { guessRide, guessTimeline } from './guess.ts';
import { locate, withoutDetours, type Stretch } from './locate.ts';
import { isTooFar, rideRoute, walkRoute } from './route.ts';
import { addSeconds, type Step, type Trip } from './trip.ts';

const PASSING_BY = 15 * 60 * 1000;

/** What a trip is made from, with the links to where it came from. */
type Sources = Pick<Trip, 'album' | 'map'> & { pins: Pin[]; timeline?: Period[] };

export async function importTrip(
	{ title, media }: Album,
	{ album, map, pins, timeline = guessTimeline(media) }: Sources
): Promise<Trip> {
	const stretches = findStretches(timeline, pins, media);
	if (stretches.length === 0) {
		error(
			400,
			'Niets toont dat je op de dagen van dit album ergens op deze kaart was. Kijk na of de kaart klopt en of het album de fotolocaties deelt, of kies een tijdlijn met die dagen.'
		);
	}

	return connect({
		name: nameOf(title),
		album,
		map,
		places: pins.map(({ name, position }) => ({ name, position })),
		steps: await toSteps(stretches, media),
		// A step lasts up to its end, and the last photo is part of it.
		until: addSeconds(lastSighting(stretches[stretches.length - 1]).time, 1)
	});
}

/** The title of an album without the dates in front of it, such as `2026-01-01_2026-01-07_`. */
export function nameOf(title: string) {
	return title.replace(/^\d{4}[\d\s_-]*(?=\p{L})/u, '');
}

/** From the first pin to the last, so home and the way from and to it stay out. */
export function findStretches(timeline: Period[], pins: Pin[], media: Media[]) {
	const located = timeline.flatMap((period) => locate(period, pins, media));
	const first = located.findIndex(({ pin }) => pin);
	const last = located.findLastIndex(({ pin }) => pin);
	const all = join(located.slice(first, last + 1));

	return join(
		all.map((stretch, index) =>
			isPassingBy(all, index, media) ? { ...stretch, pin: undefined } : stretch
		)
	);
}

function join(stretches: Stretch[]) {
	const joined: Stretch[] = [];
	for (const stretch of stretches) {
		const last = joined.at(-1);
		if (last && isSameStop(last, stretch)) {
			last.pin ??= stretch.pin;
			last.path.push(...stretch.path);
		} else {
			joined.push({ ...stretch, path: [...stretch.path] });
		}
	}
	return joined;
}

/** Walking on without reaching another pin still belongs to the same stop. */
function isSameStop(last: Stretch, stretch: Stretch) {
	if (last.by || stretch.by) return false;
	if (last.pin && stretch.pin) return last.pin === stretch.pin;
	return stretch.isWalked || !isTooFar(lastSighting(last).position, stretch.path[0].position);
}

/** Walking past a pin, between two other stops, without taking a photo. */
function isPassingBy(stretches: Stretch[], index: number, media: Media[]) {
	const [before, stretch, after] = [index - 1, index, index + 1].map((at) => stretches[at]);
	if (!before?.pin || !stretch.pin || !after?.pin) return false;

	const [from, until] = [stretch, after].map(({ path }) => path[0].time);
	const isShort = Date.parse(until) - Date.parse(from) < PASSING_BY;
	return isShort && takenBetween(media, from, until).length === 0;
}

/** Each step starts where the one before ended. */
async function toSteps(stretches: Stretch[], media: Media[]) {
	const steps: Step[] = [];
	for (const [index, { by, pin, path, isWalked }] of stretches.entries()) {
		const [{ time: from, position: start }] = path;
		const last = index > 0 ? lastSighting(stretches[index - 1]) : undefined;
		const isRide = last && !by && !isWalked && isTooFar(last.position, start);
		if (isRide) steps.push(await guessRide(addSeconds(from, -1), last.position, start));

		const sightings = last && !isRide ? [last, ...path] : path;
		const positions = withoutDetours(sightings, media, by).map(({ position }) => position);
		if (by) steps.push({ type: 'ride', by, from, route: await rideRoute(by, positions) });
		if (pin) {
			const { name, position } = pin;
			const isAtPin = positions.every((at) => isAt(at, position));
			const route = isAtPin ? [] : await walkRoute(positions);
			steps.push({ type: 'stop', name, position, from, route });
		}
	}
	return steps;
}

function lastSighting({ path }: Stretch) {
	return path[path.length - 1];
}
