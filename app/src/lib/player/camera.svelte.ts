/** The views on the map. Every view tells where the camera is when a part of a scene is over, from 0 to 1. */
import { MercatorCoordinate, type JumpToOptions } from 'maplibre-gl';
import { getMapContext } from 'svelte-maplibre-gl';
import type { Area } from '#lib/story/scene.ts';
import type { Position } from '#lib/trip/trip.ts';
import type { Track } from './track.ts';

type Screen = { width: number; height: number };

/** The time the camera takes to get to a new scene, in seconds. */
export const APPROACH = 4;

/** The time in which the map moves one screen height, in seconds. */
const SCREEN_TIME = 45;

/** How wide the whole world is at zoom 0, in pixels. */
const WORLD = 512;

const CLOSEST = 16.5;

/** Where a plane takes off and lands. */
export const RUNWAY = 9;

/** Flies to where the view starts, and stays with it from there. */
export function useCamera(view: (screen: Screen) => JumpToOptions) {
	const { map } = getMapContext();
	let arrived = false;

	$effect(() => {
		if (!map) return;

		const { clientWidth: width, clientHeight: height } = map.getContainer();
		const camera = view({ width, height });

		if (arrived) map.jumpTo(camera);
		else map.flyTo({ ...camera, duration: APPROACH * 1000 });
		arrived = true;
	});
}

/** The world turns until the trip is in front, and comes closer. */
export function fromSpace(area: Area, part: number, screen: Screen): JumpToOptions {
	const camera = overview(area, screen);
	const [lng, lat] = camera.center;
	const width = 0.84 * Math.min(screen.width, screen.height);
	const girth = Math.PI * width * Math.cos((lat * Math.PI) / 180);
	const far = Math.log2(girth / WORLD);
	const zoom = between(far, camera.zoom, part ** 2);
	// Less and less as it comes closer, so that the trip stays in sight.
	const turn = (90 * (1 - part)) / 2 ** (zoom - far);

	return { ...camera, center: [lng - turn, lat], zoom };
}

/** A whole area, on a wide screen to the right of the words. */
export function overview(area: Area, { width, height }: Screen) {
	const [start, end] = cornersOf(area);
	const left = 0.9 * Math.max(width - height, 0);
	const fit = Math.min(
		(0.75 * (width - left)) / (end.x - start.x),
		(0.65 * height) / (end.y - start.y)
	);

	return {
		center: middleOf(area),
		zoom: Math.min(Math.log2(fit / WORLD), CLOSEST),
		bearing: 0,
		pitch: 0,
		padding: { left, right: 0 }
	};
}

/** Moves along with the traveller, from as high as the distance asks for. */
export function follow(track: Track, part: number, seconds: number, { height }: Screen) {
	const distance = (height * (seconds - APPROACH)) / SCREEN_TIME;
	const zoom = Math.min(Math.log2(distance / (WORLD * track.length)), CLOSEST);
	const nearby = [-0.08, -0.04, 0, 0.04, 0.08].map((step) => track.at(part + step));

	return {
		center: average(nearby),
		zoom,
		bearing: 10 * Math.sin(Math.PI * part),
		pitch: between(20, 50, (zoom - 6) / 9),
		padding: { left: 0, right: 0 }
	};
}

/** Follows a flight, from closer by when it takes off and lands. The part that is left goes from 1 to 0. */
export function fly(track: Track, part: number, seconds: number, left: number, screen: Screen) {
	const camera = follow(track, part, seconds, screen);

	return { ...camera, zoom: between(camera.zoom, RUNWAY, (2 * left - 1) ** 4) };
}

/** One spot in the middle of the left half. */
export function beside(position: Position, part: number, { width }: Screen): JumpToOptions {
	return {
		center: position,
		zoom: CLOSEST,
		bearing: 10 * Math.sin(Math.PI * part),
		pitch: 50,
		padding: { left: 0, right: width / 2 }
	};
}

export function middleOf(area: Area): Position {
	const [start, end] = cornersOf(area);

	return new MercatorCoordinate((start.x + end.x) / 2, (start.y + end.y) / 2).toLngLat().toArray();
}

/** The upper left and the lower right one, on the flat map. */
function cornersOf([west, south, east, north]: Area) {
	return [
		MercatorCoordinate.fromLngLat([west, north]),
		MercatorCoordinate.fromLngLat([east, south])
	];
}

function average(positions: Position[]): Position {
	const [lng, lat] = positions.reduce((sum, position) => [
		sum[0] + position[0],
		sum[1] + position[1]
	]);

	return [lng / positions.length, lat / positions.length];
}

function between(start: number, end: number, part: number) {
	return start + (end - start) * Math.min(Math.max(part, 0), 1);
}
