import polyline from '@mapbox/polyline';
import { expect, test, vi } from 'vitest';
import type { Position } from '#lib/trip/trip.ts';
import { followRoads } from './valhalla.ts';

vi.mock('node:timers/promises', () => ({ setTimeout: () => {} }));

const START: Position = [0, 0];
const ROUND: Position[] = [START, [0.01, 0], [0.01, 0.01], [0, 0.01], START];

test('a round walk without a road that fits stays as it is', async () => {
	answerWith(Response.json({}), roadAlong([START, START]));

	expect(await followRoads(ROUND, 'pedestrian')).toEqual(ROUND);
});

test('asks once more when it is refused', async () => {
	answerWith(new Response(null, { status: 429 }), roadAlong(ROUND));

	expect(await followRoads(ROUND, 'pedestrian')).toEqual(ROUND);
});

function answerWith(...answers: Response[]) {
	vi.stubGlobal('fetch', () => Promise.resolve(answers.shift()));
}

function roadAlong(route: Position[]) {
	const shape = polyline.fromGeoJSON({ type: 'LineString', coordinates: route }, 6);
	return Response.json({ trip: { legs: [{ shape }] } });
}
