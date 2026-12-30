/** Makes a walk flow. On a map it goes from corner to corner, and whoever follows that shakes along. */
import { lineChunk, lineString, simplify } from '@turf/turf';
import type { Position } from '#lib/trip/trip.ts';

/** In kilometres, rounds and degrees. Together they move a point by some fifteen metres. */
const APART = 0.005;
const ROUNDS = 12;
const TOLERANCE = 0.000002;

export function smooth(route: Position[]): Position[] {
	if (route.length < 3) return route;

	const pieces = lineChunk(lineString(route), APART).features;
	const starts = pieces.map(({ geometry }) => geometry.coordinates[0] as Position);
	let points = [...starts, route[route.length - 1]];
	for (let round = 0; round < ROUNDS; round++) points = points.map(average);

	const line = simplify(lineString(points), { tolerance: TOLERANCE });
	return line.geometry.coordinates as Position[];
}

/** The middle of a point and the ones next to it. The ends stay where they are. */
function average(point: Position, index: number, points: Position[]): Position {
	const [before, after] = [points[index - 1], points[index + 1]];
	if (!before || !after) return point;

	return [(before[0] + point[0] + after[0]) / 3, (before[1] + point[1] + after[1]) / 3];
}
