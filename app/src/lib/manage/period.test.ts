import { expect, test } from 'vitest';
import { periodAround } from './period.ts';

const times = ['09:00:00', '09:59:59', '10:00:00', '11:00:00', '11:08:00'].map(at);

test('a period stays halfway from the photos next to it', () => {
	expect(periodAround(times, 2, 3)).toEqual({
		from: '2026-06-01T10:00:00',
		until: '2026-06-01T11:04:00'
	});
});

test('a period is a little longer than the photos in it', () => {
	expect(periodAround(times, 0, 4)).toEqual({
		from: '2026-06-01T08:50:00',
		until: '2026-06-01T11:18:00'
	});
});

function at(time: string) {
	return `2026-06-01T${time}+02:00`;
}
