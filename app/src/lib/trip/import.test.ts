import { expect, test, vi } from 'vitest';
import type { Period } from '#lib/sources/google-timeline.ts';
import type { Media } from './album.ts';
import { guessTimeline } from './guess.ts';
import { findStretches, importTrip } from './import.ts';
import { localTime, type Position } from './trip.ts';

/** The roads go exactly the way you went. */
vi.mock('#lib/sources/valhalla.ts', () => ({ followRoads: (path: Position[]) => path }));

const HOME: Position = [9, 9];
const HARBOUR: Position = [0, 0];
/** At 55 metres from the harbour. */
const CAFE: Position = [0.0005, 0];
const MARKET: Position = [0.01, 0];
const LIGHTHOUSE: Position = [0.02, 0];

const pins = [
	{ name: 'Harbour', position: HARBOUR, onRoute: true },
	{ name: 'Cafe', position: CAFE, onRoute: false },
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

test('nobody walks that fast, so the phone was wrong', () => {
	const nearHome: Position = [9, 9.1];

	expect(namesOf([go('walk', '10:00', HARBOUR, HOME, nearHome, HARBOUR)])).toEqual(['Harbour']);
});

test('a walk to a view and back is no mistake', () => {
	const view: Position = [0, 0.005];
	const [{ path }] = findStretches([go('walk', '10:00', HARBOUR, view, HARBOUR)], pins, []);

	expect(path.map(({ position }) => position)).toContainEqual(view);
});

test('a long walk is no ride, also when the phone did not follow it', async () => {
	const walk: Period = {
		type: 'walk',
		path: [
			{ time: at('10:00'), position: HARBOUR },
			{ time: at('10:40'), position: LIGHTHOUSE }
		]
	};

	expect(await stepsOf(walk)).toMatchObject([
		{ name: 'Harbour' },
		{ name: 'Lighthouse', route: [HARBOUR, LIGHTHOUSE] }
	]);
});

test('you stay where you were seen, also when the place itself is further on', async () => {
	const beach: Position = [0.003, 0];

	expect(await stepsOf(go('visit', '10:00', beach, beach))).toMatchObject([
		{ name: 'Harbour', route: [beach] }
	]);
});

test('during a visit you can be elsewhere, until you are not seen there for a while', () => {
	const visit: Period = {
		type: 'visit',
		path: [
			{ time: at('10:00'), position: HARBOUR },
			{ time: at('13:00'), position: HARBOUR }
		]
	};
	const photos = [photo('10:30', CAFE), photo('10:40', CAFE)];
	const stretches = findStretches([visit], pins, photos);

	expect(stretches.map(({ pin, path }) => [pin?.name, path[0].time])).toEqual([
		['Harbour', '2026-05-01T10:00:00+00:00'],
		['Cafe', '2026-05-01T10:30:00+00:00'],
		['Harbour', '2026-05-01T10:40:02+00:00']
	]);
});

test('you stay where you are, as long as another place is not much closer', () => {
	const between: Position = [0.0003, 0];

	expect(
		namesOf([go('visit', '10:00', HARBOUR, ...Array<Position>(5).fill(between), HARBOUR)])
	).toEqual(['Harbour']);
});

test('without a Timeline you went to the next place in the longest pause between photos', () => {
	const photos = [photo('10:00', HARBOUR), photo('10:10'), photo('12:00'), photo('12:20', MARKET)];
	const stretches = findStretches(guessTimeline(photos), pins, photos);

	expect(stretches.map(({ pin, path }) => [pin?.name, path[0].time])).toEqual([
		['Harbour', at('10:00')],
		['Market', at('12:00')]
	]);
});

test('without a Timeline the trip still lasts from the first photo to the last', () => {
	const photos = [photo('09:50'), photo('10:00', HARBOUR), photo('10:10')];
	const [{ path }] = findStretches(guessTimeline(photos), pins, photos);

	expect([path[0].time, path[path.length - 1].time]).toEqual([at('09:50'), at('10:10')]);
});

function namesOf(timeline: Period[], ...media: Media[]) {
	return findStretches(timeline, pins, media).flatMap(({ by, pin }) => by ?? pin?.name ?? []);
}

async function stepsOf(...timeline: Period[]) {
	const links = { album: 'https://photos.example/album', map: 'https://maps.example/map' };
	const { steps } = await importTrip(
		{ title: 'Atlantis', media: [] },
		{ ...links, pins, timeline }
	);
	return steps;
}

/** Five minutes from one position to the next. */
function go(type: Period['type'], start: string, ...positions: Position[]): Period {
	const path = positions.map((position, index) => ({
		time: localTime(Date.parse(at(start)) + index * 5 * 60 * 1000, 0),
		position
	}));
	return { type, path };
}

function photo(time: string, position?: Position): Media {
	const url = 'https://photos.example/photo';
	return { id: time, type: 'photo', url, width: 4, height: 3, taken: at(time), position };
}

function at(time: string) {
	return `2026-05-01T${time}:00+00:00`;
}
