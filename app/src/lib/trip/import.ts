/** Makes the first version of a trip out of an album, a map and a Timeline. */
import { error } from '@sveltejs/kit';
import type { Pin } from '#lib/sources/google-my-maps.ts';
import type { Period } from '#lib/sources/google-timeline.ts';
import { takenBetween, type Album, type Media } from './album.ts';
import { connect } from './connect.ts';
import { locate, withoutDetours, type Stretch } from './locate.ts';
import { rideRoute, walkRoute } from './route.ts';
import type { Step, Trip } from './trip.ts';

const PASSING_BY = 15 * 60 * 1000;

/** What a trip is made from, with the links to where it came from. */
type Sources = Pick<Trip, 'album' | 'map'> & { pins: Pin[]; timeline: Period[] };

export async function importTrip(
	{ title, media }: Album,
	{ album, map, pins, timeline }: Sources
): Promise<Trip> {
	const stretches = findStretches(timeline, pins, media);
	if (stretches.length === 0) {
		error(400, 'Op de dagen van dit album kwam je volgens de tijdlijn nergens op deze kaart.');
	}

	return connect({
		name: nameOf(title),
		album,
		map,
		places: pins.map(({ name, position }) => ({ name, position })),
		steps: await toSteps(stretches, media),
		until: stretches[stretches.length - 1].path.at(-1)!.time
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
		all.map((stretch, index) => (isPassingBy(all, index, media) ? { path: stretch.path } : stretch))
	);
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

	const [from, until] = [stretch, after].map(({ path }) => path[0].time);
	const isShort = Date.parse(until) - Date.parse(from) < PASSING_BY;
	return isShort && takenBetween(media, from, until).length === 0;
}

/** Each step starts where the one before ended. */
async function toSteps(stretches: Stretch[], media: Media[]) {
	const steps: Step[] = [];
	for (const [index, { by, pin, path }] of stretches.entries()) {
		const start = stretches[index - 1]?.path.slice(-1) ?? [];
		const positions = withoutDetours([...start, ...path], media).map(({ position }) => position);
		const from = path[0].time;

		if (by) steps.push({ type: 'ride', by, from, route: await rideRoute(by, positions) });
		if (pin) {
			const { name, position } = pin;
			steps.push({ type: 'stop', name, position, from, route: await walkRoute(positions) });
		}
	}
	return steps;
}
