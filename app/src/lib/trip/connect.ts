/** Lets each step of a trip start where the one before ended. */
import { distance } from '@turf/turf';
import { walkRoute } from './route.ts';
import type { Position, Step, Trip } from './trip.ts';

/** In kilometres. */
const SAME_SPOT = 0.1;

/** Joins two parts of the same stop, and walks to a step when the one before ended elsewhere. */
export async function connect(trip: Trip): Promise<Trip> {
	const steps: Step[] = [];
	for (const step of trip.steps.filter(hasOwnStart)) {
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

/** Not when you were gone at once, to a stop that starts at the same moment. */
function hasOwnStart(step: Step, index: number, steps: Step[]) {
	const next = steps[index + 1];
	return step.type === 'ride' || next?.type !== 'stop' || step.from !== next.from;
}

/** From one ride to the next is no walk, because there is no stop it belongs to. */
async function walkTo(step: Step, last: Step) {
	const isTransfer = last.type === 'ride' && step.type === 'ride';
	const path = pathOf(last);
	const [start, end] = [path[path.length - 1], pathOf(step)[0]];
	if (isTransfer || isAt(start, end, SAME_SPOT)) return;

	const { way } = step;
	const isKnown = way && isAt(way[0], start) && isAt(way[way.length - 1], end);
	return isKnown ? way : [start, ...(await walkRoute([start, end])), end];
}

function pathOf(step: Step) {
	return step.type === 'stop' && step.route.length === 0 ? [step.position] : step.route;
}
