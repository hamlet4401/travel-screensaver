import { getAlbum } from '#lib/server/albums.ts';
import { listPlaying, readSettings, readTrip } from '#lib/server/data.ts';
import { tellStory } from '#lib/story/story.ts';
import type { PageServerLoad } from './$types';

export const ssr = false;

const YEAR = 60 * 60 * 24 * 365;

export const load: PageServerLoad = async ({ params, cookies }) => {
	const trip = await readTrip(params.trip);
	const [album, { locale, pace }, trips] = await Promise.all([
		getAlbum(trip.album),
		readSettings(),
		listPlaying()
	]);

	// At home a screen gets the page without https.
	cookies.set('trip', params.trip, { path: '/', maxAge: YEAR, secure: false });

	return {
		name: trip.name,
		scenes: tellStory(trip, album.media, pace),
		locale,
		next: trips[(trips.indexOf(params.trip) + 1) % trips.length] ?? params.trip
	};
};
