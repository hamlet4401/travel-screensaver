/** How you go over a way while a scene lasts, and from how high you see it. */
import { MercatorCoordinate } from 'maplibre-gl';
import { sineInOut } from 'svelte/easing';
import type { MediaScene, MoveScene } from '#lib/story/scene.ts';
import type { Position } from '#lib/trip/trip.ts';
import { courseOf, middleOf, trackOf } from './track.ts';

export type Spot = ReturnType<ReturnType<typeof journeyOf>['at']>;

/** How wide the whole world is at zoom 0, in pixels. */
export const WORLD = 512;

/** The faster you go, the higher the camera, so that the ground passes by as fast. In pixels per second. */
const PACE = 200;
/** How calmly it climbs to there and comes down again, in zoom levels per second. */
const CLIMB = 0.4;
/** From how close you see things at most, in zoom levels. */
const CLOSEST = 16.9;

/** How high a plane gets above the map, in pixels. */
const CRUISING_HEIGHT = 75;

/** How many strides you make in a second, or how many times the pedals go round. */
const RHYTHM: Partial<Record<MoveScene['by'], number>> = { foot: 0.7, bike: 0.7 };

/** Where someone on foot looks who stays somewhere: towards the camera. In degrees from the north. */
const LOOKING_BACK = 150;

/** How far the camera and the traveller look around for where the way goes, so that they do not shake. In pixels. */
const CAMERA_REACH = 150;
const TRAVELLER_REACH = 60;
const SAMPLES = 15;

export function journeyOf({ by, route, gone: [start, end], speed, soft }: MoveScene | MediaScene) {
	const track = trackOf(route);
	/** How long the whole way and this part of it take at full speed. */
	const whole = track.length / speed;
	const seconds = (end - start) * whole;

	return { at };

	function at(part: number) {
		const gone = start + (end - start) * part;
		const position = track.at(gone);

		const up = sineInOut(speedAfter(whole * Math.min(gone, 1 - gone)));
		const highest = Math.min(Math.log2(PACE / (speed * pixelsIn(0, position))), CLOSEST);
		const lowest = Math.min(highest + CLIMB * soft, CLOSEST);
		const zoom = lowest + (highest - lowest) * up;

		const pixel = 1 / (track.length * pixelsIn(zoom, position));
		const around = (reach: number) => track.at(gone + reach * pixel);
		const nearby = Array.from({ length: 2 * SAMPLES + 1 }, (_, index) =>
			around((index / SAMPLES - 1) * CAMERA_REACH)
		);

		return {
			gone,
			position,
			/** In degrees from the north. */
			course:
				by === 'foot' && start === end
					? LOOKING_BACK
					: courseOf(around(-TRAVELLER_REACH), around(TRAVELLER_REACH)),
			/** Above the ground, in pixels. */
			height: by === 'plane' ? CRUISING_HEIGHT * up : 0,
			/** How many are behind you, and how far you go in one: from 0 while you stand to 1. */
			strides: (RHYTHM[by] ?? 0) * seconds * part,
			reach: speedAfter(seconds * Math.min(part, 1 - part)),
			center: middleOf(nearby),
			zoom
		};
	}

	/** The part of your full speed that you have so far from where you start or stop. From 0 to 1. */
	function speedAfter(seconds: number) {
		return Math.min(Math.sqrt((2 * Math.max(seconds, 0)) / soft), 1);
	}
}

/** How many pixels a kilometre is. */
function pixelsIn(zoom: number, position: Position) {
	const metre = MercatorCoordinate.fromLngLat(position).meterInMercatorCoordinateUnits();
	return 1000 * metre * WORLD * 2 ** zoom;
}
