/** Tells a trip in scenes: what to show, in which order and for how long. */
import {
	along,
	bbox,
	distance,
	length,
	lineSliceAlong,
	lineString,
	multiPoint,
	nearestPointOnLine
} from '@turf/turf';
import { takenBetween, type Media } from '#lib/trip/album.ts';
import { eachOnce, endOf, type Position, type Trip } from '#lib/trip/trip.ts';
import {
	SOFT,
	type Area,
	type MediaScene,
	type Moment,
	type MoveScene,
	type Scene
} from './scene.ts';
import { SHORTEST, type Tempo } from './settings.ts';
import { smooth } from './smooth.ts';

/** In kilometres, kilometres per hour and hours. */
const SAME_SPOT = 0.1;
const FASTEST_WALK = 6;
const SAME_TIME = 1 / 6;

/** How fast you go on the screen, in kilometres per hour. A second there is a minute. */
const SPEEDS: Record<MoveScene['by'], number> = {
	foot: 4,
	bike: 15,
	tram: 20,
	bus: 30,
	ferry: 30,
	metro: 35,
	car: 50,
	motorbike: 50,
	train: 100,
	plane: 800
};
const MINUTES_IN_HOUR = 60;
/** How long a long move takes to get up to speed, as a part of its time at full speed. So the camera climbs calmly. */
const CALM = 1 / 4;

const HOUR = 60 * 60 * 1000;
const DAY_STARTS = { hours: 5 };

/** A step with how many kilometres it is, until when it lasts, how it goes and where to, and what was photographed. */
type Step = Stretch & { shots: Shot[] };
type Stretch = Trip['steps'][number] &
	Pick<MoveScene, 'by' | 'place'> & { whole: number; until: string };

/** A photo or video with where it was taken, which is a guess when Google does not know. */
type Shot = Media & { position: Position };

export function tellStory(trip: Trip, media: Media[], tempo: Tempo): Scene[] {
	const steps = toSteps(trip, media);
	const days = Map.groupBy(steps, ({ from }) => dayOf(from));

	return [
		{
			type: 'title',
			name: trip.name,
			from: momentOf(trip.steps[0].from),
			until: momentOf(trip.until),
			seconds: tempo.title,
			area: areaOf(steps)
		},
		...[...days.values()].flatMap((day) => tellDay(day, tempo))
	];
}

/** Each way starts where the one before it ended, so that the line on the map has no gaps. */
function toSteps(trip: Trip, media: Media[]): Step[] {
	let last: Position[] = [];

	return trip.steps.map((step, index) => {
		const way = [...last, ...routeOf(trip, index)];
		const route = step.type === 'stop' ? smooth(way) : way;
		last = route.slice(-1);
		const stretch = {
			by: 'foot' as const,
			...step,
			route,
			whole: kilometres(route),
			until: endOf(trip, index),
			place: trip.steps.slice(index).find((next) => next.type === 'stop')?.name
		};
		const taken = takenBetween(media, stretch.from, stretch.until);

		return {
			...stretch,
			shots: taken.map((item) => ({ ...item, position: spotOf(item, stretch, taken) }))
		};
	});
}

/** On foot you also walk to the stop, and from there to the ride after it. */
function routeOf({ steps }: Trip, index: number): Position[] {
	const [step, next] = [steps[index], steps[index + 1]];
	if (step.type === 'ride') return step.route;

	const onward = next?.type === 'ride' ? next.way : undefined;
	const route = [...(step.way ?? []), ...step.route, ...(onward ?? [])];
	return route.length > 0 ? route : [step.position];
}

function tellDay(steps: Step[], tempo: Tempo): Scene[] {
	return [
		{
			type: 'day',
			from: momentOf(steps[0].from),
			seconds: tempo.day,
			position: steps[0].route[0],
			places: eachOnce(steps.filter((step) => step.type === 'stop')),
			area: areaOf(steps)
		},
		...steps.flatMap((step) => tellStep(step, tempo))
	];
}

/** Moves on to where the next photos were taken, shows them, and moves on again. */
function tellStep(step: Step, tempo: Tempo): Scene[] {
	const scenes: Scene[] = [];
	let gone = 0;
	let time = step.from;

	for (const shots of toGroups(step)) {
		const [{ taken, position }] = shots;
		moveOn(taken, position);
		scenes.push(...toScreens(shots, step, gone, tempo));
		time = shots[shots.length - 1].taken;
	}
	moveOn(step.until);

	return scenes;

	function moveOn(until: string, position?: Position) {
		const end = goneBy(step, gone, [time, until], position);
		const isFirst = scenes.length === 0;
		if (!isFirst && end - gone < SAME_SPOT) return;

		scenes.push(toMove(step, [gone, end], [time, until], tempo));
		gone = end;
	}
}

/** How many kilometres are behind you by then: as close to the position as you can be. */
function goneBy(step: Step, gone: number, [from, until]: [string, string], position?: Position) {
	if (!position) return step.whole;

	const reach = step.type === 'ride' ? step.whole : gone + FASTEST_WALK * hours(from, until);
	const furthest = Math.min(step.whole, reach);
	if (furthest - gone < SAME_SPOT) return furthest;

	const ahead = lineSliceAlong(lineString(step.route), gone, furthest);
	return gone + nearestPointOnLine(ahead, position).properties.totalDistance;
}

function toMove(
	step: Step,
	[start, end]: [number, number],
	[from, until]: [string, string],
	tempo: Tempo
): MoveScene {
	const way = onTheWay(step, [start, end], tempo);
	const flatOut = (end - start) / way.speed;
	// A short piece slows down again before it is at full speed.
	const seconds = flatOut < way.soft ? 2 * Math.sqrt(flatOut * way.soft) : flatOut + way.soft;

	return {
		type: 'move',
		...way,
		from: momentOf(from),
		until: momentOf(until),
		seconds: Math.max(SHORTEST, seconds)
	};
}

function onTheWay(step: Step, [start, end]: [number, number], tempo: Tempo) {
	const { type, by, place, route, whole } = step;
	// A ride is one movement, also when photos interrupt it.
	const furthest = type === 'ride' ? whole : end - start;
	// Faster than it should be when it would take too long.
	const speed = Math.max(SPEEDS[by] / MINUTES_IN_HOUR, (furthest * (1 + CALM)) / tempo.travel);

	return {
		by,
		place,
		route,
		gone: [start / (whole || 1), end / (whole || 1)] as [number, number],
		speed,
		soft: Math.max(SOFT, (furthest / speed) * CALM)
	};
}

/**
 * A photo without a position gets its place from the time on a ride, and from the photo next to it at
 * a stop.
 */
function spotOf({ taken, position }: Media, step: Stretch, others: Media[]): Position {
	if (position) return position;
	if (step.type === 'ride') {
		const gone = step.whole * passed(step.from, taken, step.until);
		return along(lineString(step.route), gone).geometry.coordinates as Position;
	}

	return findClosest()?.position ?? step.position;

	function findClosest() {
		const located = others.filter((other) => other.position);
		const closest = Math.min(...located.map(apart));
		return located.find((other) => apart(other) === closest);
	}

	function apart(other: Media) {
		return Math.abs(hours(taken, other.taken));
	}
}

/** Photos taken one after the other, and at a stop also around the same spot. */
function toGroups({ type, shots }: Step) {
	const groups: Shot[][] = [];
	for (const shot of shots) {
		const group = groups.at(-1);
		const isTogether =
			group &&
			hours(group[group.length - 1].taken, shot.taken) < SAME_TIME &&
			(type === 'ride' || distance(group[0].position, shot.position) < SAME_SPOT);

		if (isTogether) group.push(shot);
		else groups.push([shot]);
	}
	return groups;
}

function toScreens(shots: Shot[], step: Step, gone: number, tempo: Tempo): MediaScene[] {
	const screens: Shot[][] = [];
	for (const shot of shots) {
		const last = screens.at(-1);
		if (last?.length === 1 && isPortraitPhoto(last[0]) && isPortraitPhoto(shot)) last.push(shot);
		else screens.push([shot]);
	}

	return screens.map((media) => {
		const [{ taken, position, seconds }] = media;
		return {
			type: 'media',
			...onTheWay(step, [gone, gone], tempo),
			position,
			media,
			from: momentOf(taken),
			seconds: seconds ? Math.ceil(tempo.video / seconds) * seconds : tempo.photo
		};
	});
}

function isPortraitPhoto({ type, width, height }: Media) {
	return type === 'photo' && height > width;
}

function areaOf(steps: Step[]) {
	const positions = steps.flatMap((step) =>
		step.type === 'stop' ? [step.position, ...step.route] : step.route
	);
	return bbox(multiPoint(positions)) as Area;
}

function kilometres(route: Position[]) {
	return route.length > 1 ? length(lineString(route)) : 0;
}

function hours(from: string, until: string) {
	return (Date.parse(until) - Date.parse(from)) / HOUR;
}

/** Which part of the time was over, between 0 and 1. */
function passed(from: string, time: string, until: string) {
	const whole = hours(from, until);
	return whole ? hours(from, time) / whole : 1;
}

/** Late at night it is still the same day for a traveller. */
export function dayOf(time: string) {
	return Temporal.PlainDateTime.from(time).subtract(DAY_STARTS).toPlainDate().toString();
}

export function momentOf(time: string): Moment {
	const utc = Date.parse(time);
	const local = Temporal.PlainDateTime.from(time).toZonedDateTime('UTC').epochMilliseconds;

	return { utc, offset: local - utc };
}
