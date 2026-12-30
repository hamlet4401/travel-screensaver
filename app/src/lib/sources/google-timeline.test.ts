import { expect, test } from 'vitest';
import { readTimeline } from './google-timeline.ts';

test('reads the visits and the rides of the trip, with the points on the way', () => {
	const timeline = JSON.stringify({
		semanticSegments: [
			{ startTime: at('06:00', 1), endTime: at('07:00', 1), visit: visit('9.0°, 9.0°') },
			{ startTime: at('08:00'), endTime: at('09:00'), visit: visit('2.0°, 1.0°') },
			{ startTime: at('08:00'), endTime: at('09:00'), visit: visit('2.1°, 1.1°', 1) },
			{
				startTime: at('09:00'),
				endTime: at('10:00'),
				activity: {
					start: { latLng: '2.0°, 1.0°' },
					end: { latLng: '4.0°, 3.0°' },
					topCandidate: { type: 'IN_BUS' }
				}
			},
			{
				startTime: at('08:00'),
				endTime: at('10:00'),
				timelinePath: [
					{ point: '2.0°, 1.0°', time: at('08:30') },
					{ point: '3.0°, 2.0°', time: at('09:30') }
				]
			}
		]
	});

	expect(readTimeline(timeline, at('08:30'), at('12:00'))).toEqual([
		{
			type: 'visit',
			path: [
				{ time: at('08:00'), position: [1, 2] },
				{ time: at('08:30'), position: [1, 2] },
				{ time: at('09:00'), position: [1, 2] }
			]
		},
		{
			type: 'bus',
			path: [
				{ time: at('09:00'), position: [1, 2] },
				{ time: at('09:30'), position: [2, 3] },
				{ time: at('10:00'), position: [3, 4] }
			]
		}
	]);
});

test('tells how late it was there, not on the phone that is back home', () => {
	const flight = {
		startTime: at('08:00'),
		startTimeTimezoneUtcOffsetMinutes: 60,
		endTime: at('10:00'),
		endTimeTimezoneUtcOffsetMinutes: -210,
		activity: {
			start: { latLng: '2.0°, 1.0°' },
			end: { latLng: '4.0°, 3.0°' },
			topCandidate: { type: 'FLYING' }
		}
	};
	const onTheWay = {
		startTime: at('08:00'),
		endTime: at('10:00'),
		timelinePath: [{ point: '3.0°, 2.0°', time: at('09:00') }]
	};
	const [{ path }] = readTimeline(
		JSON.stringify({ semanticSegments: [flight, onTheWay] }),
		at('08:30'),
		at('12:00')
	);

	expect(path.map(({ time }) => time)).toEqual([
		'2026-05-05T07:00:00+01:00',
		'2026-05-05T08:00:00+01:00',
		'2026-05-05T04:30:00-03:30'
	]);
});

function at(time: string, day = 5) {
	return `2026-05-0${day}T${time}:00.000+02:00`;
}

/** A visit with a level is a part of another one, such as a shop in a mall. */
function visit(latLng: string, hierarchyLevel?: number) {
	return { hierarchyLevel, topCandidate: { placeLocation: { latLng } } };
}
