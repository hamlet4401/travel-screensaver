import { z } from 'zod';

/** Longitude first, the order GeoJSON and MapLibre use. */
export const Position = z.tuple([z.number(), z.number()]);
export type Position = z.infer<typeof Position>;

/** Local time with its offset, such as `2026-01-01T09:00:00+01:00`, also where that is zero. */
export const Time = z.iso
	.datetime({ offset: true })
	.overwrite((time) => time.replace('Z', '+00:00'));

/** What the clocks said where they are this far ahead of UTC, both in milliseconds. */
export function localTime(moment: number, offset: number) {
	const [clock, ahead] = [moment + offset, Math.abs(offset)].map((time) =>
		new Date(time).toISOString()
	);
	return `${clock.slice(0, 'yyyy-mm-ddThh:mm:ss'.length)}${offset < 0 ? '-' : '+'}${ahead.slice(11, 16)}`;
}

/** On the clock it is written in. */
export function addSeconds(time: string, seconds: number) {
	const timeZone = time.slice(-'+00:00'.length);
	return Temporal.Instant.from(time).add({ seconds }).toString({ timeZone });
}

export function isBetween(time: string, from: string, until: string) {
	return Date.parse(time) > Date.parse(from) && Date.parse(time) < Date.parse(until);
}

export const Vehicle = z.enum([
	'plane',
	'bus',
	'car',
	'train',
	'tram',
	'metro',
	'ferry',
	'bike',
	'motorbike'
]);
export type Vehicle = z.infer<typeof Vehicle>;

export const Place = z.object({ name: z.string().min(1), position: Position });
export type Place = z.infer<typeof Place>;

/** How you walked there, when the step before ended somewhere else. */
const Way = z.array(Position).optional();

/** Being somewhere. */
const Stop = Place.extend({
	type: z.literal('stop'),
	from: Time,
	way: Way,
	/** Where you walked while you were there, or the one spot you were at. Empty at the place itself. */
	route: z.array(Position)
});
export type Stop = z.infer<typeof Stop>;

/** Going somewhere. */
const Ride = z.object({
	type: z.literal('ride'),
	by: Vehicle,
	/** Nothing shows this ride, but it was too far to walk. It changes along with the steps around it. */
	isGuess: z.boolean().optional(),
	from: Time,
	way: Way,
	route: z.array(Position).min(2)
});
export type Ride = z.infer<typeof Ride>;

const Step = z.discriminatedUnion('type', [Stop, Ride]);
export type Step = z.infer<typeof Step>;

/** Trip files are never converted, so a new field is optional or has a default. */
export const Trip = z.object({
	name: z.string().min(1),
	/** Links to the album and the map this trip was made from. */
	album: z.url(),
	map: z.url(),
	/** Every place on the map, also those you were not seen at. */
	places: z.array(Place),
	/** What happened, in order. */
	steps: z.array(Step).min(1),
	until: Time
});
export type Trip = z.infer<typeof Trip>;

/** Each step lasts until the next one starts. */
export function endOf({ steps, until }: Trip, index: number) {
	return steps[index + 1]?.from ?? until;
}

/** Every place where you can have been: those of the map, and those of the steps that are not on it. */
export function placesOf({ steps, places }: Trip) {
	return eachOnce([...places, ...steps.filter((step) => step.type === 'stop')]);
}

export function eachOnce(places: Place[]): Place[] {
	const byName = Map.groupBy(places, ({ name }) => name);
	return [...byName].map(([name, [{ position }]]) => ({ name, position }));
}
