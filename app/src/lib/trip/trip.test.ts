import { expect, test } from 'vitest';
import { Time } from './trip.ts';

test('a time in London has an offset too', () => {
	expect(Time.parse('2026-01-01T09:00:00Z')).toBe('2026-01-01T09:00:00+00:00');
});
