/** Tells where you are on a route, and which way you go, when a part of it is behind you, from 0 to 1. */
import { LngLat, MercatorCoordinate } from 'maplibre-gl';
import type { Position } from '#lib/trip/trip.ts';

export type Track = ReturnType<typeof trackOf>;

export function trackOf(route: Position[]) {
	// Measured on the flat map, because that is also how MapLibre draws a part of a line.
	const points = route.map((position) => MercatorCoordinate.fromLngLat(position));
	const gone = [0];
	for (const [index, { x, y }] of points.slice(1).entries()) {
		gone.push(gone[index] + Math.hypot(x - points[index].x, y - points[index].y));
	}
	const length = gone[gone.length - 1];

	return { length, kilometres: kilometresOf(route), at, course };

	function at(part: number): Position {
		const distance = Math.min(Math.max(part, 0), 1) * length;
		const next = gone.findIndex((far) => far > distance);
		if (next < 0) return route[route.length - 1];

		const [start, end] = [points[next - 1], points[next]];
		const between = (distance - gone[next - 1]) / (gone[next] - gone[next - 1]);
		return new MercatorCoordinate(
			start.x + (end.x - start.x) * between,
			start.y + (end.y - start.y) * between
		)
			.toLngLat()
			.toArray();
	}

	/** In degrees, clockwise from the north. */
	function course(part: number) {
		const [behind, ahead] = [part - 0.005, part + 0.005].map((step) =>
			MercatorCoordinate.fromLngLat(at(step))
		);

		return (Math.atan2(ahead.x - behind.x, behind.y - ahead.y) * 180) / Math.PI;
	}
}

function kilometresOf(route: Position[]) {
	const points = route.map((position) => LngLat.convert(position));
	const metres = points
		.slice(1)
		.reduce((total, point, index) => total + points[index].distanceTo(point), 0);

	return metres / 1000;
}
