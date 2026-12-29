import { z } from 'zod';

/** Longitude first, the order GeoJSON and MapLibre use. */
export const Position = z.tuple([z.number(), z.number()]);
export type Position = z.infer<typeof Position>;

/** Local time with its offset, such as `2026-01-01T09:00:00+01:00`, also where that is zero. */
export const Time = z.iso
	.datetime({ offset: true })
	.overwrite((time) => time.replace('Z', '+00:00'));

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

/** Being somewhere. The route is where you walked. */
const Stop = z.object({
	type: z.literal('stop'),
	name: z.string(),
	position: Position,
	from: Time,
	route: z.array(Position)
});

/** Going somewhere. */
const Ride = z.object({
	type: z.literal('ride'),
	by: Vehicle,
	from: Time,
	route: z.array(Position).min(2)
});

/** What happened, in order. Each step lasts until the next one starts. */
export const Trip = z.object({
	name: z.string(),
	album: z.url(),
	steps: z.array(z.discriminatedUnion('type', [Stop, Ride])).min(1),
	until: Time
});
export type Trip = z.infer<typeof Trip>;
