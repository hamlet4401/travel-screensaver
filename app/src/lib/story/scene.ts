/** What a trip looks like once it is told. The player knows nothing but this. */
import type { Media } from '#lib/trip/album.ts';
import type { Place, Position, Vehicle } from '#lib/trip/trip.ts';

/** A moment in milliseconds, with how far the clocks there are ahead of UTC. */
export type Moment = { utc: number; offset: number };

/** West, south, east and north. */
export type Area = [number, number, number, number];

/** How many seconds a scene takes to get up to speed, and as many to slow down. A short one takes half its time, a long move more than this. */
export const SOFT = 3;

type Timed = { from: Moment; seconds: number };

/** You stay at the position while the scene lasts. */
type Still = Timed & { position: Position };

type OnTheWay = {
	by: Vehicle | 'foot';
	/** Where you go to, on foot you are there already. Without it the trip ends on the way. */
	place?: string;
	/** How fast you go, in kilometres per second of the scene. */
	speed: number;
	/** How many seconds it takes to get up to that speed, and as many to stop. */
	soft: number;
	/** The whole way. All scenes that take place on it have the same one. */
	route: Position[];
	/** Which part of it is behind you when the scene starts and when it ends, from 0 to 1. */
	gone: [number, number];
};

export type TitleScene = Timed & {
	type: 'title';
	name: string;
	until: Moment;
	area: Area;
};

export type DayScene = Still & { type: 'day'; places: Place[]; area: Area };

/** While you move, the clock runs. A route without length is staying where you are. */
export type MoveScene = Timed & OnTheWay & { type: 'move'; until: Moment };

/** One photo or video, or two portrait photos next to each other. */
export type MediaScene = Still & OnTheWay & { type: 'media'; media: Media[] };

export type Scene = TitleScene | DayScene | MoveScene | MediaScene;
