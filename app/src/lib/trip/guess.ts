/** Guesses the rides that nothing shows. */
import { distance } from '@turf/turf';
import { rideRoute } from './route.ts';
import type { Position, Ride, Step } from './trip.ts';

/** In kilometres. */
const TOO_FAR_TO_DRIVE = 500;

export async function guessRide(from: string, start: Position, end: Position): Promise<Ride> {
	const by = distance(start, end) > TOO_FAR_TO_DRIVE ? 'plane' : 'car';
	return { type: 'ride', by, isGuess: true, from, route: await rideRoute(by, [start, end]) };
}

export function isGuess(step?: Step) {
	return step?.type === 'ride' && step.isGuess;
}
