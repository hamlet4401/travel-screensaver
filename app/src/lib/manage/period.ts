/** Guesses when you were at a place from the photos you took there. */

const SECOND = 1000;
const MARGIN = 10 * 60 * SECOND;

/** From a little before the first photo until a little after the last, but not up to the photos next to them. */
export function periodAround(times: string[], first: number, last: number) {
	return {
		from: move(times[first], -margin(times[first - 1], times[first])),
		until: move(times[last], Math.max(margin(times[last], times[last + 1]), SECOND))
	};
}

function margin(before?: string, after?: string) {
	return before && after ? Math.min((Date.parse(after) - Date.parse(before)) / 2, MARGIN) : MARGIN;
}

/** Local time without its offset, as a date field wants it. */
function move(time: string, milliseconds: number) {
	const clock = Date.parse(`${time.slice(0, 'yyyy-mm-ddThh:mm:ss'.length)}Z`) + milliseconds;
	return new Date(Math.ceil(clock / SECOND) * SECOND).toISOString().slice(0, -'.000Z'.length);
}
