/** Writes days, times and distances the way people do in the language of the settings. */
import type { Moment } from '#lib/story/scene.ts';

export type Format = ReturnType<typeof createFormat>;

export function createFormat(locale: string) {
	const day = formatter({ weekday: 'long', day: 'numeric', month: 'long' });
	const days = formatter({ day: 'numeric', month: 'long', year: 'numeric' });
	const time = formatter({ weekday: 'long', hour: 'numeric', minute: '2-digit' });
	const distance = new Intl.NumberFormat(locale, {
		style: 'unit',
		unit: 'kilometer',
		maximumFractionDigits: 0
	});

	return {
		day: (moment: Moment) => day.format(onTheClock(moment)),
		days: (from: Moment, until: Moment) => days.formatRange(onTheClock(from), onTheClock(until)),
		time: (moment: Moment) => time.format(onTheClock(moment)),
		distance: (kilometres: number) => distance.format(kilometres)
	};

	function formatter(options: Intl.DateTimeFormatOptions) {
		return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
	}
}

/** What the clocks there said, as if it were UTC. */
function onTheClock({ utc, offset }: Moment) {
	return utc + offset;
}
