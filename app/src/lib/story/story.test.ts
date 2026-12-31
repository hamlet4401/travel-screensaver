import { expect, test } from 'vitest';
import type { Media } from '#lib/trip/album.ts';
import type { Position, Trip } from '#lib/trip/trip.ts';
import { SOFT, type Scene } from './scene.ts';
import { Settings, SHORTEST } from './settings.ts';
import { tellStory } from './story.ts';

const { tempo } = Settings.parse({});

/** One degree here is 111 kilometres. */
const trip: Trip = {
	name: 'Atlantis',
	album: 'https://photos.example/atlantis',
	map: 'https://maps.example/atlantis',
	places: [],
	steps: [
		{
			type: 'stop',
			name: 'Harbour',
			position: [0, 0],
			from: at('09:00'),
			route: [
				[0, 0],
				[0.1, 0]
			]
		},
		{
			type: 'ride',
			by: 'bus',
			from: at('10:00'),
			route: [
				[0.1, 0],
				[0.5, 0]
			]
		},
		{ type: 'stop', name: 'Lighthouse', position: [0.5, 0], from: at('11:00'), route: [] }
	],
	until: at('12:00')
};

test('shows the title, the day and then how you went and what you saw', () => {
	expect(tell(photo('11:30')).map(({ type }) => type)).toEqual([
		'title',
		'day',
		'move',
		'move',
		'move',
		'media'
	]);
});

test('starts a new day in the morning and not at midnight', () => {
	const [evening, night, morning] = [at('23:00'), at('01:00', 2), at('09:00', 2)];
	const steps = [evening, night, morning].map((from) => ({ ...trip.steps[0], from }));
	const story = tellStory({ ...trip, steps, until: at('10:00', 2) }, [], tempo);

	expect(ofType(story, 'day').map(({ from }) => from.utc)).toEqual([
		Date.parse(evening),
		Date.parse(morning)
	]);
});

test('goes no further on foot to a photo than you can walk in that time', () => {
	const [walk] = ofType(tell(photo('09:30', { position: [0.1, 0] })), 'move');

	expect(walk.gone[1]).toBeCloseTo(3 / 11.1);
});

test('starts each way where the one before it ended', () => {
	const [walk, ride] = trip.steps;
	const steps = [walk, { ...ride, route: ride.route.slice(1) }];
	const [, move] = ofType(tellStory({ ...trip, steps }, [], tempo), 'move');

	expect(move.route[0]).toEqual([0.1, 0]);
});

test('stops a ride where a photo was taken', () => {
	const story = tell(photo('10:15'));
	const [, ride] = ofType(story, 'move');
	const [shown] = ofType(story, 'media');

	expect(ride.gone[1]).toBeCloseTo(0.25);
	expect(shown.position[0]).toBeCloseTo(0.2);
});

test('stops a ride at the photo itself when it knows its place', () => {
	const story = tell(photo('10:15', { position: [0.4, 0] }));
	const [, ride] = ofType(story, 'move');

	expect(ride.gone[1]).toBeCloseTo(0.75);
});

test('goes the whole way of a ride that took no time', () => {
	const [start, ride, end] = trip.steps;
	const steps = [start, { ...ride, from: end.from }, end];
	const [, move] = ofType(tellStory({ ...trip, steps }, [], tempo), 'move');

	expect(move.gone).toEqual([0, 1]);
});

test('takes a second for every minute of a ride, and a few to get up to speed', () => {
	const route: Position[] = [
		[0, 0],
		[0.05, 0]
	];
	const steps = [{ ...trip.steps[1], route }];
	const [ride] = ofType(tellStory({ ...trip, steps }, [], tempo), 'move');

	expect(ride.seconds).toBeCloseTo(11.1 + SOFT, 1);
});

test('goes faster when a ride would take too long', () => {
	const [, ride] = ofType(tell(), 'move');

	expect(ride.seconds).toBeCloseTo(tempo.travel);
});

test('waits only for a moment when a photo was taken before the ride left', () => {
	const [, ride] = ofType(tell(photo('10:00')), 'move');

	expect(ride).toMatchObject({ gone: [0, 0], seconds: SHORTEST });
});

test('puts two portrait photos next to each other', () => {
	const portrait = { width: 3, height: 4 };
	const story = tell(photo('11:30', portrait), photo('11:31', portrait), photo('11:32'));

	expect(ofType(story, 'media').map(({ media }) => media.length)).toEqual([2, 1]);
});

test('takes the place of the nearest photo when Google does not know it', () => {
	const story = tell(
		photo('11:00', { position: [0.6, 0] }),
		photo('11:30'),
		photo('11:40', { position: [0.7, 0] })
	);

	expect(ofType(story, 'media').map(({ position }) => position)).toEqual([
		[0.6, 0],
		[0.7, 0],
		[0.7, 0]
	]);
});

function tell(...media: Media[]) {
	return tellStory(trip, media, tempo);
}

function ofType<Type extends Scene['type']>(scenes: Scene[], type: Type) {
	return scenes.filter((scene): scene is Extract<Scene, { type: Type }> => scene.type === type);
}

function photo(time: string, changes: Partial<Media> = {}): Media {
	const url = 'https://photos.example/photo';
	return { id: time, type: 'photo', url, width: 4, height: 3, taken: at(time), ...changes };
}

function at(time: string, day = 1) {
	return `2026-05-0${day}T${time}:00+02:00`;
}
