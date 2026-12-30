/** What a trip looks like once it is told. The player knows nothing but this. */
import type { Media } from '#lib/trip/album.ts';
import type { Place, Position, Vehicle } from '#lib/trip/trip.ts';

/** A moment in milliseconds, with how far the clocks there are ahead of UTC. */
export type Moment = { utc: number; offset: number };

/** West, south, east and north. */
export type Area = [number, number, number, number];

type Timed = { from: Moment; seconds: number };

/** You stay at the position while the scene lasts. */
type Still = Timed & { position: Position };

/** How you go, and where to. On foot you are there already. Without a place the trip ends on the way. */
type Going = { by: Vehicle | 'foot'; place?: string };

export type TitleScene = Timed & {
	type: 'title';
	name: string;
	until: Moment;
	area: Area;
};

export type DayScene = Still & { type: 'day'; places: Place[]; area: Area };

/** While you move, the clock runs. A route without length is staying where you are. */
export type MoveScene = Timed &
	Going & {
		type: 'move';
		until: Moment;
		route: Position[];
		/** How many kilometres the whole way is, and how many of them are left when it ends. */
		whole: number;
		left: number;
	};

/** One photo or video, or two portrait photos next to each other. */
export type MediaScene = Still & Going & { type: 'media'; media: Media[] };

export type Scene = TitleScene | DayScene | MoveScene | MediaScene;
