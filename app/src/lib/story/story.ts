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
import type { Area, MediaScene, Moment, MoveScene, Scene } from './scene.ts';
import type { Pace } from './settings.ts';

/** In kilometres, kilometres per hour, hours and seconds. */
const SAME_SPOT = 0.1;
const WALKING_SPEED = 6;
const SAME_TIME = 1 / 6;
const SHORTEST_RIDE = 15;

const HOUR = 60 * 60 * 1000;
const DAY_STARTS = { hours: 5 };

/** A step with its length, until when it lasts, where it leads and what was photographed. */
type Step = Stretch & { shots: Shot[] };
type Stretch = Trip['steps'][number] & { whole: number; until: string; place?: string };

/** A photo or video with where it was taken, which is a guess when Google does not know. */
type Shot = Media & Whereabouts;
type Whereabouts = Pick<MediaScene, 'position' | 'left'>;

export function tellStory(trip: Trip, media: Media[], pace: Pace): Scene[] {
	const steps = toSteps(trip, media);
	const days = Map.groupBy(steps, ({ from }) => dayOf(from));

	return closeGaps([
		{
			type: 'title',
			name: trip.name,
			from: momentOf(trip.steps[0].from),
			until: momentOf(trip.until),
			seconds: pace.title,
			area: areaOf(steps)
		},
		...[...days.values()].flatMap((day) => tellDay(day, pace))
	]);
}

/** Lets each move start where the one before it ended, so that the line on the map has no gaps. */
function closeGaps(scenes: Scene[]): Scene[] {
	let last: Position[] = [];

	return scenes.map((scene) => {
		if (scene.type !== 'move') return scene;

		const route = [...last, ...scene.route];
		last = route.slice(-1);
		return { ...scene, route };
	});
}

function toSteps(trip: Trip, media: Media[]): Step[] {
	return trip.steps.map((step, index) => {
		const route = routeOf(trip, index);
		const stretch = {
			...step,
			route,
			whole: kilometres(route),
			until: endOf(trip, index),
			place: trip.steps.slice(index).find((next) => next.type === 'stop')?.name
		};
		const taken = takenBetween(media, stretch.from, stretch.until);

		return {
			...stretch,
			shots: taken.map((item) => ({ ...item, ...whereabouts(item, stretch, taken) }))
		};
	});
}

/** On foot you also walk to the stop, and from there to the ride after it. */
function routeOf({ steps }: Trip, index: number): Position[] {
	const [step, next] = [steps[index], steps[index + 1]];
	if (step.type === 'ride') return step.route;

	const onward = next?.type === 'ride' ? next.way : undefined;
	return [...(step.way ?? []), ...step.route, ...(onward ?? [])];
}

function tellDay(steps: Step[], pace: Pace): Scene[] {
	return [
		{
			type: 'day',
			from: momentOf(steps[0].from),
			seconds: pace.day,
			position: startOf(steps[0]),
			places: eachOnce(steps.filter((step) => step.type === 'stop')),
			area: areaOf(steps)
		},
		...steps.flatMap((step) => tellStep(step, pace))
	];
}

/** Moves on to where the next photos were taken, shows them, and moves on again. */
function tellStep(step: Step, pace: Pace): Scene[] {
	const scenes: Scene[] = [];
	let gone = 0;
	let time = step.from;

	for (const shots of toGroups(step)) {
		const [{ taken, position }] = shots;
		moveOn(taken, position);
		scenes.push(...toScreens(shots, step.place, pace));
		time = shots[shots.length - 1].taken;
	}
	moveOn(step.until);

	return scenes;

	function moveOn(until: string, position?: Position) {
		const end = goneBy(step, gone, [time, until], position);
		const isFirst = scenes.length === 0;
		if (!isFirst && end - gone < SAME_SPOT) return;

		scenes.push(toMove(step, [gone, end], [time, until], pace));
		gone = end;
	}
}

/** How many kilometres of the route are behind you by then, on foot no further than you can walk. */
function goneBy(step: Step, gone: number, [from, until]: [string, string], position?: Position) {
	if (step.type === 'ride') return step.whole * passed(step.from, until, step.until);

	const furthest = Math.min(step.whole, gone + WALKING_SPEED * hours(from, until));
	if (!position || furthest - gone < SAME_SPOT) return furthest;

	const ahead = lineSliceAlong(lineString(step.route), gone, furthest);
	return gone + nearestPointOnLine(ahead, position).properties.totalDistance;
}

function toMove(
	step: Step,
	[start, end]: [number, number],
	[from, until]: [string, string],
	pace: Pace
): MoveScene {
	return {
		type: 'move',
		by: step.type === 'ride' ? step.by : 'foot',
		place: step.place,
		from: momentOf(from),
		until: momentOf(until),
		seconds: secondsFor(step, end - start, pace),
		route: between(step, start, end),
		whole: step.whole,
		left: step.whole - end
	};
}

function startOf(step: Step): Position {
	return between(step, 0, 0)[0];
}

function between(step: Step, start: number, end: number): Position[] {
	if (step.type === 'stop' && step.route.length < 2) return [step.route[0] ?? step.position];

	const line = lineString(step.route);
	return end > start
		? (lineSliceAlong(line, start, end).geometry.coordinates as Position[])
		: [along(line, start).geometry.coordinates as Position];
}

function secondsFor(step: Step, gone: number, pace: Pace) {
	if (step.type === 'stop') return pace.walk;

	const seconds = step.by === 'plane' ? pace.flight : pace.ride;
	return Math.max(SHORTEST_RIDE, (seconds * gone) / (step.whole || 1));
}

/** On the way it follows from the time, at a stop the photo itself or the one next to it knows. */
function whereabouts({ taken, position }: Media, step: Stretch, others: Media[]): Whereabouts {
	if (step.type === 'ride') {
		const gone = step.whole * passed(step.from, taken, step.until);
		const { geometry } = along(lineString(step.route), gone);
		return { position: geometry.coordinates as Position, left: step.whole - gone };
	}

	return { position: position ?? findClosest()?.position ?? step.position };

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

function toScreens(shots: Shot[], place: string | undefined, pace: Pace): MediaScene[] {
	const screens: Shot[][] = [];
	for (const shot of shots) {
		const last = screens.at(-1);
		if (last?.length === 1 && isPortraitPhoto(last[0]) && isPortraitPhoto(shot)) last.push(shot);
		else screens.push([shot]);
	}

	return screens.map((media) => {
		const [{ taken, position, left, seconds }] = media;
		return {
			type: 'media',
			place,
			position,
			left,
			media,
			from: momentOf(taken),
			seconds: seconds ? Math.ceil(pace.video / seconds) * seconds : pace.photo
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
