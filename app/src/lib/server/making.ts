/** Makes trips in the background, because a proxy often waits no longer than a minute for a page. */
import { problemOf } from '#lib/explain.ts';
import type { Trip } from '#lib/trip/trip.ts';
import { addTrip } from './data.ts';

/** How it goes, by the link of the album. */
const making = new Map<string, Progress>();
type Progress = { isBusy: boolean; problem?: string };

export function progressOf(album: string): Progress {
	return making.get(album) ?? { isBusy: false };
}

/** Once at a time for each album. */
export async function makeTrip(album: string, make: () => Promise<Trip>) {
	if (progressOf(album).isBusy) return;

	making.set(album, { isBusy: true });
	try {
		await addTrip(await make());
		making.delete(album);
	} catch (cause) {
		making.set(album, { isBusy: false, problem: problemOf(cause) });
	}
}
