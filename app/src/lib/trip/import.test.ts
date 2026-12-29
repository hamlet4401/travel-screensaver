import { expect, test } from 'vitest';
import type { Period } from '#lib/sources/google-timeline.ts';
import type { Media } from './album.ts';
import { findStretches } from './import.ts';
import type { Position } from './trip.ts';

const HOME: Position = [9, 9];
const HARBOUR: Position = [0, 0];
const MARKET: Position = [0.05, 0];
const LIGHTHOUSE: Position = [0.1, 0];

const pins = [
	{ name: 'Harbour', position: HARBOUR, onRoute: true },
	{ name: 'Market', position: MARKET, onRoute: true },
	{ name: 'Lighthouse', position: LIGHTHOUSE, onRoute: true }
];

test('starts at the first place and ends at the last, so home stays out', () => {
	const timeline = [
		go('visit', '08:00', HOME),
		go('visit', '10:00', HARBOUR),
		go('bus', '11:00', HARBOUR, LIGHTHOUSE),
		go('visit', '12:00', LIGHTHOUSE),
		go('car', '13:00', LIGHTHOUSE, HOME)
	];
	const path = findStretches(timeline, pins, []).flatMap((stretch) => stretch.path);

	expect(path.map(({ position }) => position)).toEqual([HARBOUR, HARBOUR, LIGHTHOUSE, LIGHTHOUSE]);
});

test('walking past a place is no stop, unless there is a photo of it', () => {
	const timeline = [
		go('visit', '10:00', HARBOUR),
		go('walk', '11:00', HARBOUR, MARKET, LIGHTHOUSE),
		go('visit', '12:00', LIGHTHOUSE)
	];

	expect([namesOf(timeline), namesOf(timeline, photo('11:05', MARKET))]).toEqual([
		['Harbour', 'Lighthouse'],
		['Harbour', 'Market', 'Lighthouse']
	]);
});

function namesOf(timeline: Period[], ...media: Media[]) {
	return findStretches(timeline, pins, media).flatMap(({ by, pin }) => by ?? pin?.name ?? []);
}

/** Five minutes from one position to the next. */
function go(type: Period['type'], start: string, ...positions: Position[]): Period {
	const path = positions.map((position, index) => ({
		time: new Date(Date.parse(at(start)) + index * 5 * 60 * 1000).toISOString(),
		position
	}));
	return { type, path };
}

function photo(time: string, position: Position): Media {
	const url = 'https://photos.example/photo';
	return { id: time, type: 'photo', url, width: 4, height: 3, taken: at(time), position };
}

function at(time: string) {
	return `2026-05-01T${time}:00Z`;
}
