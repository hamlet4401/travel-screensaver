/** Lets each step of a trip start where the one before ended. */
import { distance } from '@turf/turf';
import { guessRide, isGuess } from './guess.ts';
import { isTooFar, walkRoute } from './route.ts';
import { addSeconds, isBetween, type Position, type Step, type Trip } from './trip.ts';

/** In kilometres. */
const SAME_SPOT = 0.1;

/**
 * Joins two parts of the same stop, and lets you walk to a step that starts somewhere else than the
 * one before it ended. Too far to walk becomes a guessed ride, from when you `left`, or else 1 second
 * before the step.
 */
export async function connect(trip: Trip, left?: string): Promise<Trip> {
	const steps: Step[] = [];
	for (const step of await guessRides(trip.steps.filter(hasOwnStart), left)) {
		const last = steps.at(-1);
		const way = last && (await walkTo(step, last));
		if (last?.type === 'stop' && step.type === 'stop' && last.name === step.name) {
			const route = [...last.route, ...(way ?? []), ...step.route];
			steps.splice(-1, 1, { ...last, route });
		} else {
			steps.push({ ...step, way });
		}
	}
	return { ...trip, steps };
}

export function isAt(one: Position, other: Position, reach = 0) {
	return distance(one, other) <= reach;
}

/** Not when you were gone at once. So its type and its start together say which step it is. */
function hasOwnStart({ type, from }: Step, index: number, steps: Step[]) {
	return !steps.slice(index + 1).some((later) => later.type === type && later.from === from);
}

/**
 * Keeps a guess that still fits, makes it again when a step next to it moved, drops it when it is not
 * needed, and adds one where it is missing.
 */
async function guessRides(steps: Step[], left?: string) {
	const all: Step[] = [];
	for (const [index, step] of steps.entries()) {
		const last = all.at(-1);
		if (isGuess(step)) {
			all.push(...(await rideTo(steps[index + 1], last, step.from, step)));
		} else {
			const isKnown = last && left && isBetween(left, last.from, step.from);
			const from = isKnown ? left : addSeconds(step.from, -1);
			if (!isGuess(last)) all.push(...(await rideTo(step, last, from)));
			all.push(step);
		}
	}
	while (isGuess(all.at(-1))) all.pop();
	return all;
}

async function rideTo(step: Step | undefined, last: Step | undefined, from: string, guess?: Step) {
	if (!step || !last) return [];

	const [start, end] = [endPosition(last), startPosition(step)];
	const hasTime = Date.parse(from) > Date.parse(last.from);
	if (!isTooFar(start, end) || !hasTime) return [];

	const fits =
		guess && !isTooFar(startPosition(guess), start) && !isTooFar(endPosition(guess), end);
	return [fits ? guess : await guessRide(from, start, end)];
}

/** From one ride to the next is no walk, because there is no stop it belongs to. */
async function walkTo(step: Step, last: Step) {
	const isTransfer = last.type === 'ride' && step.type === 'ride';
	const [start, end] = [endPosition(last), startPosition(step)];
	if (isTransfer || isAt(start, end, SAME_SPOT)) return;

	const { way } = step;
	const isKnown = way && isAt(way[0], start) && isAt(way[way.length - 1], end);
	return isKnown ? way : [start, ...(await walkRoute([start, end])), end];
}

function startPosition(step: Step) {
	return pathOf(step)[0];
}

function endPosition(step: Step) {
	const path = pathOf(step);
	return path[path.length - 1];
}

function pathOf(step: Step) {
	return step.type === 'stop' && step.route.length === 0 ? [step.position] : step.route;
}
