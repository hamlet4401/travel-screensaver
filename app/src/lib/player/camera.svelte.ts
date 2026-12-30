/** The views on the map. Every view tells where the camera is when a part of a scene is over, from 0 to 1. */
import { MercatorCoordinate, type JumpToOptions, type LngLatLike, type Map } from 'maplibre-gl';
import { untrack } from 'svelte';
import { getMapContext } from 'svelte-maplibre-gl';
import { createSubscriber } from 'svelte/reactivity';
import type { Area } from '#lib/story/scene.ts';
import type { Position } from '#lib/trip/trip.ts';
import { WORLD } from './journey.ts';
import { courseOf } from './track.ts';

type Screen = { width: number; height: number };
type View = JumpToOptions & { center: LngLatLike; zoom: number; bearing: number };

/** Closer than this, the area of a day is no overview any more. */
const CLOSEST = 15;

/** How many degrees the camera looks at a way from the side. */
const ASIDE = 30;

/** Goes to where a scene starts, and stays with it from there. A view can look at what the bearing was before. */
export function useCamera(view: (screen: Screen, before: number) => View) {
	const { map } = getMapContext();
	const before = map?.getBearing() ?? 0;
	let isThere = false;

	$effect(() => {
		if (!map) return;

		const container = map.getContainer();
		const { clientWidth: width, clientHeight: height } = container;
		const camera = view({ width, height }, before);
		const isVisible = container.checkVisibility({ visibilityProperty: true });
		// The map writes down where it is, and that is no reason to go there again.
		untrack(() => (isThere || !isVisible ? goAlong(map, camera) : flyTo(map, camera)));
		isThere = true;
	});
}

/** How the map is turned and tilted, also while it moves. In degrees. */
export function useAngles() {
	const { map } = getMapContext();
	const follow = createSubscriber((update) => {
		const moves = map?.on('move', update);
		return () => moves?.unsubscribe();
	});

	return {
		get bearing() {
			follow();
			return map?.getBearing() ?? 0;
		},
		get pitch() {
			follow();
			return map?.getPitch() ?? 0;
		}
	};
}

/** Draws the map at once, so that it never lags behind what stands on it. */
function goAlong(map: Map, camera: View) {
	map.jumpTo(camera).redraw();
}

function flyTo(map: Map, camera: View) {
	const levels = Math.abs(camera.zoom - map.getZoom());
	const degrees = Math.abs(turnOf(camera.bearing - map.getBearing()));
	map.flyTo({ ...camera, duration: 1500 + 400 * levels + 10 * degrees });
}

/** The world turns until the trip is in front, and comes closer. */
export function fromSpace(area: Area, part: number, screen: Screen): View {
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
		center: centerOf(area),
		zoom: Math.min(Math.log2(fit / WORLD), CLOSEST),
		bearing: 0,
		pitch: 0,
		padding: { top: 0, bottom: 0, left, right: 0 }
	};
}

/** A spot from the side, flatter from close by. It is clear of the words and of a photo on the right half. */
export function near(zoom: number, isBesidePhoto: boolean, { width, height }: Screen) {
	return {
		zoom,
		pitch: between(38, 57, (zoom - 9) / 5),
		padding: {
			top: 260,
			bottom: 0,
			left: isBesidePhoto ? 0 : 0.3 * Math.max(width - height, 0),
			right: isBesidePhoto ? width / 2 : 0
		}
	};
}

/** The bearing to look along a way, a bit from the side where the camera has to turn the least. */
export function along(route: Position[], before: number) {
	const course = courseOf(route[0], route[route.length - 1]);

	return course - (turnOf(course - before) < 0 ? -ASIDE : ASIDE);
}

export function centerOf(area: Area): Position {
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

/** The shortest way to turn, from -180 to 180 degrees. */
function turnOf(degrees: number) {
	return degrees - 360 * Math.round(degrees / 360);
}

function between(start: number, end: number, part: number) {
	return start + (end - start) * Math.min(Math.max(part, 0), 1);
}
