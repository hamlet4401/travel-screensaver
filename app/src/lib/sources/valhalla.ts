/** Lays a rough path on real roads, with the free Valhalla server of FOSSGIS. */
import { setTimeout } from 'node:timers/promises';
import polyline from '@mapbox/polyline';
import { distance, length, lineString } from '@turf/turf';
import { z } from 'zod';
import type { Position } from '#lib/trip/trip.ts';
import { request } from './request.ts';

const WEBSITE = 'Routeplanner Valhalla';
const SERVER = 'https://valhalla1.openstreetmap.de';
const PAUSE_BETWEEN_REQUESTS = 1000;
const PAUSE_AFTER_REFUSAL = 5000;
const PRECISION = 6;

/** A GPS error sends the path this much further than the straight way, in times and in kilometres. */
const DETOUR = { times: 2.5, extra: 0.3 };

/** In kilometres. A match skips the first and the last points when they are too far from a road. */
const LOOSE_END = 1;

type Travel = 'pedestrian' | 'bus' | 'auto' | 'bicycle' | 'motorcycle';

const Answer = z.object({
	trip: z.object({ legs: z.tuple([z.object({ shape: z.string() })]) }).optional(),
	alternates: z.unknown().optional()
});

/** Questions wait for each other, also when two trips are made together. */
let turn = Promise.resolve();

/** Without a road that fits, or when the roads would cut it short, the path itself comes back. */
export async function followRoads(path: Position[], costing: Travel): Promise<Position[]> {
	const points = withoutDetours(path);
	const [start, end] = [points[0], points[points.length - 1]];

	const matched = await ask('trace_route', {
		shape: points.map(([lon, lat]) => ({ lon, lat, type: 'via' })),
		costing,
		shape_match: 'map_snap',
		trace_options: { search_radius: 100, gps_accuracy: 50, breakage_distance: 10000 }
	});
	if (!matched) {
		const way = await route(start, end);
		return way && kilometres(way) >= kilometres(points) ? way : points;
	}

	const [first, last] = [matched[0], matched[matched.length - 1]];
	return [...(await looseEnd(start, first)), ...matched, ...(await looseEnd(last, end))];

	async function looseEnd(from: Position, to: Position) {
		return distance(from, to) > LOOSE_END ? ((await route(from, to)) ?? []) : [];
	}

	function route(...ends: Position[]) {
		return ask('route', { locations: ends.map(([lon, lat]) => ({ lon, lat })), costing });
	}
}

/** Asks once more after a refusal, because an import has many questions for a free server. */
async function ask(question: string, body: object) {
	const response = await send(PAUSE_BETWEEN_REQUESTS).catch(() => send(PAUSE_AFTER_REFUSAL));
	const { trip, alternates } = Answer.parse(await response.json());
	const isBroken = Boolean(alternates);
	if (!trip || isBroken) return;

	return polyline.toGeoJSON(trip.legs[0].shape, PRECISION).coordinates as Position[];

	async function send(pause: number) {
		turn = turn.then(() => setTimeout(pause));
		await turn;
		return request(WEBSITE, `${SERVER}/${question}`, {
			method: 'POST',
			headers: { 'user-agent': 'travel-screensaver' },
			body: JSON.stringify(body)
		});
	}
}

function kilometres(route: Position[]) {
	return length(lineString(route));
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
