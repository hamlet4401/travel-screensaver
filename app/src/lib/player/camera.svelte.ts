/** The views on the map. Every view tells where the camera is when a part of a scene is over, from 0 to 1. */
import { MercatorCoordinate, type JumpToOptions, type LngLatLike, type Map } from 'maplibre-gl';
import { untrack } from 'svelte';
import { sineInOut } from 'svelte/easing';
import { getMapContext } from 'svelte-maplibre-gl';
import { createSubscriber } from 'svelte/reactivity';
import type { Area } from '#lib/story/scene.ts';
import type { Position } from '#lib/trip/trip.ts';
import { WORLD } from './journey.ts';

type Screen = { width: number; height: number };
type View = JumpToOptions & { center: LngLatLike; zoom: number };

/** Closer than this, the area of a day is no overview any more. */
const CLOSEST = 15;

/** How far the map is tilted from close by: houses get a side, and a coast is still easy to know. In degrees. */
const TILT = 40;

/** Goes to where a scene starts, and stays with it from there. */
export function useCamera(view: (screen: Screen) => View) {
	const { map } = getMapContext();
	let isThere = false;

	$effect(() => {
		if (!map) return;

		const container = map.getContainer();
		const { clientWidth: width, clientHeight: height } = container;
		const camera = view({ width, height });
		const isVisible = container.checkVisibility({ visibilityProperty: true });
		// The map writes down where it is, and that is no reason to go there again.
		untrack(() => (isThere || !isVisible ? goAlong(map, camera) : flyTo(map, camera)));
		isThere = true;
	});
}

/** How far the map is tilted, also while it moves. In degrees. */
export function usePitch() {
	const { map } = getMapContext();
	const follow = createSubscriber((update) => {
		const tilts = map?.on('pitch', update);
		return () => tilts?.unsubscribe();
	});

	return {
		get current() {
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
	map.flyTo({ ...camera, duration: 1500 + 400 * levels, easing: sineInOut });
}

/** The world turns until the trip is in front, and comes closer. */
export function fromSpace(area: Area, part: number, screen: Screen): View {
	const camera = overview(area, screen);
	const [lng, lat] = camera.center;
	const width = 0.84 * Math.min(screen.width, screen.height);
	const girth = Math.PI * width * Math.cos((lat * Math.PI) / 180);
	const far = Math.log2(girth / WORLD);
	const zoom = far + (camera.zoom - far) * part ** 2;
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
		pitch: 0,
		padding: { top: 0, bottom: 0, left, right: 0 }
	};
}

/** A spot from the side, clear of the words and of a photo on the right half. */
export function near(zoom: number, isBesidePhoto: boolean, { width, height }: Screen) {
	return {
		zoom,
		pitch: TILT,
		padding: {
			top: 140,
			bottom: 0,
			left: isBesidePhoto ? 0 : 0.3 * Math.max(width - height, 0),
			right: isBesidePhoto ? width / 2 : 0
		}
	};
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
