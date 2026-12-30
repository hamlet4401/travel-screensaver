/** Guesses where you were when there are only photos, and the rides that nothing shows. */
import { distance } from '@turf/turf';
import type { Period } from '#lib/sources/google-timeline.ts';
import { takenBetween, type Media } from './album.ts';
import { rideRoute } from './route.ts';
import type { Position, Ride, Step } from './trip.ts';

/** In kilometres. */
const SAME_VISIT = 0.075;
const TOO_FAR_TO_DRIVE = 500;

/**
 * Photos around the same spot are one visit. You went there in the longest pause between two photos.
 * The first and the last photo count too when they do not know where they were taken.
 */
export function guessTimeline(media: Media[]): Period[] {
	const visits: Period[] = [];
	for (const { taken: time, position } of media) {
		if (!position) continue;

		const last = visits.at(-1)?.path;
		if (last && distance(last[0].position, position) < SAME_VISIT) {
			last.push({ time, position });
		} else {
			const arrived = last
				? afterLongestPause(media, last[last.length - 1].time, time)
				: media[0].taken;
			visits.push({ type: 'visit', path: [arrived, time].map((at) => ({ time: at, position })) });
		}
	}

	const last = visits.at(-1)?.path;
	last?.push({ ...last[last.length - 1], time: media[media.length - 1].taken });
	return visits;
}

export async function guessRide(from: string, start: Position, end: Position): Promise<Ride> {
	const by = distance(start, end) > TOO_FAR_TO_DRIVE ? 'plane' : 'car';
	return { type: 'ride', by, isGuess: true, from, route: await rideRoute(by, [start, end]) };
}

export function isGuess(step?: Step) {
	return step?.type === 'ride' && step.isGuess;
}

function afterLongestPause(media: Media[], from: string, until: string) {
	const times = [...takenBetween(media, from, until).map(({ taken }) => taken), until];
	const pauses = times.slice(1).map((time, index) => Date.parse(time) - Date.parse(times[index]));
	return times[pauses.indexOf(Math.max(...pauses)) + 1];
}
