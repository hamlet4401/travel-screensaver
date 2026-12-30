/** Writes days and times the way people do in the language of the settings. */
import type { Moment } from './scene.ts';

export type Format = ReturnType<typeof createFormat>;

export function createFormat(locale: string) {
	const day = formatter({ weekday: 'long', day: 'numeric', month: 'long' });
	const days = formatter({ day: 'numeric', month: 'long', year: 'numeric' });
	const time = formatter({
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		hour: 'numeric',
		minute: '2-digit'
	});

	return {
		// The number stays on one line with the month.
		day: (moment: Moment) => day.format(onTheClock(moment)).replace(/(\d) /, '$1\u00a0'),
		days: (from: Moment, until: Moment) => days.formatRange(onTheClock(from), onTheClock(until)),
		time: (moment: Moment) => time.format(onTheClock(moment))
	};

	function formatter(options: Intl.DateTimeFormatOptions) {
		return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
	}
}

/** What the clocks there said, as if it were UTC. */
function onTheClock({ utc, offset }: Moment) {
	return utc + offset;
}
