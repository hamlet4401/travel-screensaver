/** Corrects a trip by hand. Each function gives the corrected trip back. */
import { error } from '@sveltejs/kit';
import { distance, lineString, nearestPointOnLine } from '@turf/turf';
import { rideRoute, walkRoute } from './route.ts';
import {
	endOf,
	placesOf,
	type Place,
	type Position,
	type Step,
	type Stop,
	type Trip,
	type Vehicle
} from './trip.ts';

/** In kilometres. */
const SAME_SPOT = 0.1;

/** Takes the place of what happened then. A step that lasts longer is cut in two. */
export function addStop(trip: Trip, { name, position }: Place, from: string, until: string) {
	const [start, end] = [from, until].map(Date.parse);
	if (start >= end) error(400, 'Het begin moet voor het einde liggen.');

	const before: Step[] = [];
	const after: Step[] = [];
	for (const [index, step] of trip.steps.entries()) {
		const [starts, ends] = [step.from, endOf(trip, index)].map(Date.parse);
		if (starts < start) before.push(ends > start ? cut(step, position)[0] : step);
		if (ends > end) after.push(starts < end ? { ...cut(step, position)[1], from: until } : step);
	}

	return connect({
		...trip,
		steps: [...before, { type: 'stop', name, position, from, route: [] }, ...after],
		until: after.length > 0 ? trip.until : until
	});
}

/** The step before lasts longer. After a ride it is the next stop that starts earlier. */
export function leaveOut(trip: Trip, from: string) {
	const index = find(trip, from);
	const steps = trip.steps.toSpliced(index, 1);
	const next = steps[index];
	if (next?.type === 'stop' && steps[index - 1]?.type === 'ride') steps[index] = { ...next, from };

	return connect({ ...trip, steps, until: next ? trip.until : from });
}

/** A place that is known moves only this stop there. A new name is for the place itself. */
export function rename(trip: Trip, from: string, name: string) {
	const index = find(trip, from);
	const stop = trip.steps[index] as Stop;
	const known = placesOf(trip).find((place) => place.name === name);
	if (known) return connect({ ...trip, steps: trip.steps.with(index, { ...stop, ...known }) });

	return {
		...trip,
		steps: trip.steps.map((step) => (step.type === 'stop' ? toNew(step) : step)),
		places: trip.places.map(toNew)
	};

	function toNew<T extends Place>(place: T): T {
		return place.name === stop.name ? { ...place, name } : place;
	}
}

/** What you did on foot belongs to the stop it led to. */
export async function changeVehicle(trip: Trip, from: string, by: Vehicle | 'foot') {
	const index = find(trip, from);
	const { route } = trip.steps[index];

	return connect({ ...trip, steps: trip.steps.with(index, await toStep()) });

	async function toStep(): Promise<Step> {
		if (by !== 'foot') return { type: 'ride', by, from, route: await rideRoute(by, route) };

		const stop = [index + 1, index - 1]
			.map((at) => trip.steps[at])
			.find((step) => step?.type === 'stop');
		if (!stop) error(400, 'Te voet kan alleen van of naar een plaats.');

		const { name, position } = stop;
		return { type: 'stop', name, position, from, route: await walkRoute(route) };
	}
}

function find({ steps }: Trip, from: string) {
	const index = steps.findIndex((step) => step.from === from);
	if (index < 0) error(409, 'Deze stap is er niet meer. Laad de pagina opnieuw.');

	return index;
}

/** In two where its route comes closest to a place. A ride goes past the place itself. */
function cut(step: Step, position: Position): [Step, Step] {
	const { route } = step;
	if (route.length < 2) return [step, step];

	const { geometry, properties } = nearestPointOnLine(lineString(route), position);
	const point = step.type === 'ride' ? position : (geometry.coordinates as Position);
	const next = Math.min(properties.segmentIndex + 1, route.length - 1);

	return [
		{ ...step, route: [...route.slice(0, next), point] },
		{ ...step, route: [point, ...route.slice(next)] }
	];
}

/** Joins two parts of the same stop, and walks to a stop when the step before ended elsewhere. */
async function connect(trip: Trip): Promise<Trip> {
	const steps: Step[] = [];
	for (const step of trip.steps) {
		if (step.type === 'ride') {
			steps.push(step);
			continue;
		}

		const last = steps.at(-1);
		const way = last && (await walkTo(step, last));
		if (last?.type === 'stop' && last.name === step.name) {
			const route = [...last.route, ...(way ?? []), ...step.route];
			steps.splice(-1, 1, { ...last, route });
		} else {
			steps.push({ ...step, way });
		}
	}
	return { ...trip, steps };
}

async function walkTo({ way, route, position }: Stop, last: Step) {
	const path = last.type === 'stop' ? [last.position, ...last.route] : last.route;
	const start = path[path.length - 1];
	const end = route[0] ?? position;
	if (isAt(start, end, SAME_SPOT)) return;

	const isKnown = way && isAt(way[0], start) && isAt(way[way.length - 1], end);
	return isKnown ? way : [start, ...(await walkRoute([start, end])), end];
}

function isAt(one: Position, other: Position, reach = 0) {
	return distance(one, other) <= reach;
}
