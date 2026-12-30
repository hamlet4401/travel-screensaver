import { describe, expect, test, vi } from 'vitest';
import { addStop, changeVehicle, leaveOut, rename } from './edit.ts';
import type { Place, Trip } from './trip.ts';

/** Every walk is a straight line. */
vi.mock('#lib/sources/valhalla.ts', () => ({ followRoads: () => [] }));

const HARBOUR: Place = { name: 'Harbour', position: [0, 0] };
const MARKET: Place = { name: 'Market', position: [0.3, 0.01] };
const LIGHTHOUSE: Place = { name: 'Lighthouse', position: [0.5, 0] };

const trip: Trip = {
	name: 'Atlantis',
	album: 'https://photos.example/atlantis',
	map: 'https://maps.example/atlantis',
	places: [HARBOUR, MARKET],
	steps: [
		{ type: 'stop', ...HARBOUR, from: at('09:00'), route: [] },
		{ type: 'ride', by: 'bus', from: at('10:00'), route: [HARBOUR.position, LIGHTHOUSE.position] },
		{ type: 'stop', ...LIGHTHOUSE, from: at('11:00'), route: [] }
	],
	until: at('12:00')
};

test('a new stop takes the place of what happened then', async () => {
	expect(tell(await addStop(trip, MARKET, at('09:30'), at('10:30')))).toEqual([
		'09:00 Harbour',
		'09:30 Market',
		'10:30 bus',
		'11:00 Lighthouse',
		'12:00 end'
	]);
});

test('a ride goes past a new stop', async () => {
	const { steps } = await addStop(trip, MARKET, at('10:20'), at('10:40'));

	expect(steps.filter(({ type }) => type === 'ride').map(({ route }) => route)).toEqual([
		[HARBOUR.position, MARKET.position],
		[MARKET.position, LIGHTHOUSE.position]
	]);
});

test('you walk to a new stop and back', async () => {
	const { steps } = await addStop(trip, MARKET, at('09:20'), at('09:40'));

	expect(steps.slice(0, 3)).toMatchObject([
		HARBOUR,
		{ ...MARKET, way: [HARBOUR.position, MARKET.position] },
		{ ...HARBOUR, way: [MARKET.position, HARBOUR.position] }
	]);
});

test('you walk back to the ride after it', async () => {
	const { steps } = await addStop(trip, MARKET, at('09:30'), at('10:00'));

	expect(steps[2]).toMatchObject({ by: 'bus', way: [MARKET.position, HARBOUR.position] });
});

test.each([
	['another stop', '09:20', '09:40'],
	['a ride', '10:20', '10:40']
])('a stop added during %s can be left out again', async (_, from, until) => {
	const added = await addStop(trip, MARKET, at(from), at(until));

	expect(await leaveOut(added, at(from))).toEqual(trip);
});

test('a ride does not last longer when the stop after it is left out', async () => {
	const added = await addStop(trip, MARKET, at('11:00'), at('11:30'));

	expect(tell(await leaveOut(added, at('11:00')))).toEqual(tell(trip));
});

test('a new name is for every time you were there', async () => {
	const { steps, places } = await rename(trip, at('09:00'), 'Port');

	expect([steps[0], places[0]]).toMatchObject([{ name: 'Port' }, { name: 'Port' }]);
});

test('the name of another place moves the stop there', async () => {
	const { steps } = await rename(trip, at('11:00'), 'Market');

	expect(steps[2]).toMatchObject(MARKET);
});

test('a place is where the map says, also after it moved there', async () => {
	const moved: Place = { ...HARBOUR, position: [0, 0.01] };
	const { steps } = await rename({ ...trip, places: [moved] }, at('09:00'), 'Harbour');

	expect(steps[0]).toMatchObject(moved);
});

describe('a stop that starts together with a ride', () => {
	const steps = trip.steps.with(0, { type: 'stop', ...HARBOUR, from: at('10:00'), route: [] });

	test('stays as it is when the ride changes', async () => {
		expect(tell(await changeVehicle({ ...trip, steps }, at('10:00'), 'ferry'))).toEqual([
			'10:00 Harbour',
			'10:00 ferry',
			'11:00 Lighthouse',
			'12:00 end'
		]);
	});

	test('makes way for the stop you walked to instead', async () => {
		expect(tell(await changeVehicle({ ...trip, steps }, at('10:00'), 'foot'))).toEqual([
			'10:00 Lighthouse',
			'12:00 end'
		]);
	});
});

test('a ride on foot belongs to the stop it leads to', async () => {
	expect(tell(await changeVehicle(trip, at('10:00'), 'foot'))).toEqual([
		'09:00 Harbour',
		'10:00 Lighthouse',
		'12:00 end'
	]);
});

function tell({ steps, until }: Trip) {
	const told = steps.map((step) => [step.from, step.type === 'stop' ? step.name : step.by]);
	return [...told, [until, 'end']].map(([time, what]) => `${time.slice(11, 16)} ${what}`);
}

function at(time: string) {
	return `2026-05-01T${time}:00+02:00`;
}
