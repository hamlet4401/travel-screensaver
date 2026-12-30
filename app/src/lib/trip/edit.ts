/** Corrects a trip by hand. Each function gives the corrected trip back. */
import { error } from '@sveltejs/kit';
import { lineString, nearestPointOnLine } from '@turf/turf';
import { connect, isAt } from './connect.ts';
import { isGuess } from './guess.ts';
import { rideRoute, walkRoute } from './route.ts';
import {
	endOf,
	placesOf,
	type Place,
	type Position,
	type Ride,
	type Step,
	type Stop,
	type Trip,
	type Vehicle
} from './trip.ts';

/** Takes the place of what happened then. A step that lasts longer is cut in two. */
export function addStop(trip: Trip, { name, position }: Place, from: string, until: string) {
	const [start, end] = [from, until].map(Date.parse);
	if (start >= end) error(400, 'Het begin moet voor het einde liggen.');

	const before: Step[] = [];
	const after: Step[] = [];
	for (const [index, step] of trip.steps.entries()) {
		const [starts, ends] = [step.from, endOf(trip, index)].map(Date.parse);
		if (starts < start) before.push(ends > start ? cut(step, position)[0] : step);
		if (starts >= end) after.push(step);
		else if (ends > end) after.push({ ...cut(step, position)[1], from: until });
	}

	const stop: Stop = { type: 'stop', name, position, from, route: [] };
	const [left, latest] = end < Date.parse(trip.until) ? [until, trip.until] : [trip.until, until];
	return connect({ ...trip, steps: [...before, stop, ...after], until: latest }, left);
}

/** The stop before or after it lasts longer. At the start or the end the trip gets shorter. */
export function leaveOut(trip: Trip, from: string) {
	const { index, step: stop } = find(trip, 'stop', from);
	if (trip.steps.length === 1) error(400, 'Dit is de enige stap van de reis.');

	const [last, next] = [trip.steps[index - 1], trip.steps[index + 1]];
	const steps = trip.steps.toSpliced(index, isGuess(last) && isGuess(next) ? 2 : 1);
	if (last?.type === 'ride' && next?.type === 'stop') steps[index] = { ...next, from };
	if (last?.type === 'ride' && next?.type === 'ride') {
		const isSameRide = last.by === next.by && !last.isGuess && !next.isGuess;
		if (isSameRide) steps.splice(index - 1, 2, joinRides(last, next, stop));
	}

	return connect({ ...trip, steps, until: next ? trip.until : from });
}

/** A place that is known moves only this stop there. A new name is for the place itself. */
export function rename(trip: Trip, from: string, name: string) {
	const { index, step: stop } = find(trip, 'stop', from);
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
	const { index, step: ride } = find(trip, 'ride', from);
	const { route } = ride;
	const path = isGuess(ride) ? [route[0], route[route.length - 1]] : route;

	return connect({ ...trip, steps: trip.steps.with(index, await toStep()) });

	async function toStep(): Promise<Step> {
		if (by !== 'foot') return { ...ride, by, route: await rideRoute(by, path) };

		const stop = [index + 1, index - 1]
			.map((at) => trip.steps[at])
			.find((step) => step?.type === 'stop');
		if (!stop) error(400, 'Te voet kan alleen van of naar een plaats.');

		const { name, position } = stop;
		return { type: 'stop', name, position, from, route: await walkRoute(path) };
	}
}

/** A stop and a ride can start together, so the time alone does not say which one it is. */
function find<T extends Step['type']>({ steps }: Trip, type: T, from: string) {
	const index = steps.findIndex((step) => step.type === type && step.from === from);
	if (index < 0) error(409, 'Deze stap is er niet meer. Laad de pagina opnieuw.');

	return { index, step: steps[index] as Extract<Step, { type: T }> };
}

/** In two where its route comes closest to a place. A ride goes past the place itself. */
function cut(step: Step, position: Position): [Step, Step] {
	const { route } = step;
	if (route.length < 2 || isGuess(step)) return [step, step];

	const { geometry, properties } = nearestPointOnLine(lineString(route), position);
	const point = step.type === 'ride' ? position : (geometry.coordinates as Position);
	const next = Math.min(properties.segmentIndex + 1, route.length - 1);

	return [
		{ ...step, route: [...route.slice(0, next), point] },
		{ ...step, route: [point, ...route.slice(next)] }
	];
}

/** One ride again. When it was cut at the stop in between, it no longer goes past there. */
function joinRides(one: Ride, other: Ride, { position }: Stop): Ride {
	const isCut = isAt(one.route[one.route.length - 1], position) && isAt(other.route[0], position);
	const route = isCut
		? [...one.route.slice(0, -1), ...other.route.slice(1)]
		: [...one.route, ...other.route];

	return { ...one, route };
}
