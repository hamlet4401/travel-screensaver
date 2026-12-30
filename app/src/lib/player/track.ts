/** A way with its distances. A part of it is a number from 0, where it starts, to 1. */
import { LngLat, MercatorCoordinate } from 'maplibre-gl';
import type { Position } from '#lib/trip/trip.ts';

export function trackOf(route: Position[]) {
	const points = route.map((position) => LngLat.convert(position));
	const gone = [0];
	for (const [index, point] of points.slice(1).entries()) {
		gone.push(gone[index] + points[index].distanceTo(point));
	}
	/** In metres. */
	const length = gone[gone.length - 1];

	return { length, at, split };

	function at(part: number): Position {
		const distance = Math.max(part, 0) * length;
		const next = gone.findIndex((far) => far > distance);
		if (next < 0) return route[route.length - 1];

		const [[west, south], [east, north]] = [route[next - 1], route[next]];
		const between = (distance - gone[next - 1]) / (gone[next] - gone[next - 1]);
		return [west + (east - west) * between, south + (north - south) * between];
	}

	/** What is behind you, and what is still ahead. */
	function split(part: number): [Position[], Position[]] {
		const here = at(part);
		const passed = gone.filter((far) => far < part * length).length;

		return [
			[...route.slice(0, passed), here],
			[here, ...route.slice(passed)]
		];
	}
}

/** The direction from one position to another, in degrees from the north. */
export function courseOf(from: Position, to: Position) {
	const [start, end] = [from, to].map((position) => MercatorCoordinate.fromLngLat(position));

	return (Math.atan2(end.x - start.x, start.y - end.y) * 180) / Math.PI;
}

export function middleOf(positions: Position[]): Position {
	const [lng, lat] = positions.reduce((sum, [x, y]) => [sum[0] + x, sum[1] + y], [0, 0]);

	return [lng / positions.length, lat / positions.length];
}
