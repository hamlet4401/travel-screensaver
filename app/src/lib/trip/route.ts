/** Finds the way from one position to the next, for each way of travelling. */
import { coordAll, distance, greatCircle } from '@turf/turf';
import { followRoads } from '#lib/sources/valhalla.ts';
import type { Position, Vehicle } from './trip.ts';

/** In kilometres. */
const TOO_FAR_TO_WALK = 2;

export function isTooFar(from: Position, to: Position) {
	return distance(from, to) > TOO_FAR_TO_WALK;
}

/** A road can stop far from where you were, such as at the sea. The ride goes all the way. */
export async function rideRoute(by: Vehicle, positions: Position[]) {
	const [start, end] = [positions[0], positions[positions.length - 1]];
	const route = await findRoute(by, positions);

	return [
		...(isTooFar(start, route[0]) ? [start] : []),
		...route,
		...(isTooFar(route[route.length - 1], end) ? [end] : [])
	];
}

function findRoute(by: Vehicle, positions: Position[]) {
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

/** One position when you stood still. */
export async function walkRoute(positions: Position[]) {
	const moves = positions.filter(
		(position, index) => index === 0 || distance(position, positions[index - 1]) > 0
	);
	return moves.length > 1 ? followRoads(moves, 'pedestrian') : moves;
}
