/** Lays a rough path on real roads, with the free Valhalla server of FOSSGIS. */
import { setTimeout } from 'node:timers/promises';
import polyline from '@mapbox/polyline';
import { distance } from '@turf/turf';
import { z } from 'zod';
import type { Position } from '#lib/trip/trip.ts';
import { request } from './request.ts';

const WEBSITE = 'Routeplanner Valhalla';
const SERVER = 'https://valhalla1.openstreetmap.de';
const PAUSE_BETWEEN_REQUESTS = 1000;
const PRECISION = 6;

/** A GPS error sends the path this much further than the straight way, in times and in kilometres. */
const DETOUR = { times: 2.5, extra: 0.3 };

type Travel = 'pedestrian' | 'bus' | 'auto' | 'bicycle' | 'motorcycle';

const Answer = z.object({
	trip: z.object({ legs: z.tuple([z.object({ shape: z.string() })]) }).optional(),
	alternates: z.unknown().optional()
});

/** Without a road that fits, the path itself comes back. */
export async function followRoads(path: Position[], costing: Travel): Promise<Position[]> {
	const points = withoutDetours(path);
	const locations = points.map(([lon, lat]) => ({ lon, lat, type: 'via' }));

	const matched = await ask('trace_route', {
		shape: locations,
		costing,
		shape_match: 'map_snap',
		trace_options: { search_radius: 100, gps_accuracy: 50, breakage_distance: 10000 }
	});
	if (matched) return matched;

	const ends = [points[0], points[points.length - 1]].map(([lon, lat]) => ({ lon, lat }));
	return (await ask('route', { locations: ends, costing })) ?? points;
}

async function ask(question: string, body: object) {
	await setTimeout(PAUSE_BETWEEN_REQUESTS);
	const response = await request(WEBSITE, `${SERVER}/${question}`, {
		method: 'POST',
		headers: { 'user-agent': 'travel-screensaver' },
		body: JSON.stringify(body)
	});
	const { trip, alternates } = Answer.parse(await response.json());
	const isBroken = Boolean(alternates);
	if (!trip || isBroken) return;

	return polyline.toGeoJSON(trip.legs[0].shape, PRECISION).coordinates as Position[];
}

function withoutDetours(path: Position[]) {
	const kept: Position[] = [];
	path.forEach((point, index) => {
		const before = kept.at(-1);
		const after = path[index + 1];
		if (before && after) {
			const straight = distance(before, after);
			const along = distance(before, point) + distance(point, after);
			if (along > DETOUR.times * straight && along - straight > DETOUR.extra) return;
		}
		kept.push(point);
	});
	return kept;
}
