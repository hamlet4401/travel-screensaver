/** How you go over a way while a scene lasts, and from how high you see it. */
import { MercatorCoordinate } from 'maplibre-gl';
import type { MediaScene, MoveScene } from '#lib/story/scene.ts';
import type { Position } from '#lib/trip/trip.ts';
import { courseOf, middleOf, trackOf } from './track.ts';

export type Spot = ReturnType<ReturnType<typeof journeyOf>['at']>;

/** How wide the whole world is at zoom 0, in pixels. */
export const WORLD = 512;

/** From how close you see the start and the end. */
const CLOSEST = { plane: 12, foot: 16.9 };
const CLOSEST_RIDE = 16.3;

/** How high a plane gets above the map, in pixels. */
const CRUISING_HEIGHT = 75;

/** The longer this is, the lower the camera stays on the way. In pixels, as the two below. */
const SPAN = 1350;
/** How far the camera and the traveller look around for where the way goes, so that they do not shake. */
const CAMERA_REACH = 150;
const TRAVELLER_REACH = 60;
const SAMPLES = 15;

/**
 * The camera rises and comes down again, in such a way that the ground always passes by as fast.
 * After "Smooth and efficient zooming and panning" by Van Wijk and Nuij.
 */
export function journeyOf({ by, route, gone }: MoveScene | MediaScene) {
	const track = trackOf(route);
	const closest = by === 'plane' || by === 'foot' ? CLOSEST[by] : CLOSEST_RIDE;
	// A ride is one movement, also when photos interrupt it. On foot you come down at every photo.
	const [start, end] = by === 'foot' ? gone : [0, 1];
	const pixels = (end - start) * track.length * pixelsIn(closest, route[0]);
	const rise = Math.asinh(pixels / SPAN) || Number.EPSILON;
	const [first, last] = gone.map(timeOf);

	return { track, at };

	function at(part: number) {
		const time = first + (last - first) * part;
		const share = (1 + Math.tanh(rise * time) / Math.tanh(rise)) / 2;
		const zoom = closest - Math.log2(Math.cosh(rise) / Math.cosh(rise * time));

		const gone = start + (end - start) * share;
		const position = track.at(gone);
		const pixel = 1 / (track.length * pixelsIn(zoom, position));
		const around = (reach: number) => track.at(gone + reach * pixel);
		const nearby = Array.from({ length: 2 * SAMPLES + 1 }, (_, index) =>
			around((index / SAMPLES - 1) * CAMERA_REACH)
		);

		return {
			gone,
			position,
			course: courseOf(around(-TRAVELLER_REACH), around(TRAVELLER_REACH)),
			height: by === 'plane' ? CRUISING_HEIGHT * climbed(gone) : 0,
			center: middleOf(nearby),
			zoom
		};
	}

	/** When a part of the way is behind you, from -1 at the start to 1 at the end. */
	function timeOf(gone: number) {
		const share = (gone - start) / (end - start || 1);
		return Math.atanh((2 * share - 1) * Math.tanh(rise)) / rise;
	}
}

/** Fast at the start, long at the top, and down again in the same way. From 0 to 1. */
function climbed(gone: number) {
	return Math.sqrt(Math.max(4 * gone * (1 - gone), 0));
}

/** How many pixels a metre is. */
function pixelsIn(zoom: number, position: Position) {
	const metre = MercatorCoordinate.fromLngLat(position).meterInMercatorCoordinateUnits();
	return metre * WORLD * 2 ** zoom;
}
