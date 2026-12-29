import { error } from '@sveltejs/kit';
import { getAlbum } from '#lib/server/albums.ts';
import { listTrips, readSettings, readTrip } from '#lib/server/data.ts';
import { tellStory } from '#lib/story/story.ts';
import type { PageServerLoad } from './$types';

export const ssr = false;

const YEAR = 60 * 60 * 24 * 365;

export const load: PageServerLoad = async ({ params, cookies }) => {
	const trips = await listTrips();
	const index = trips.indexOf(params.trip);
	if (index < 0) error(404, `There is no trip called ${params.trip}`);

	const trip = await readTrip(params.trip);
	const [album, { locale, pace }] = await Promise.all([
		getAlbum(params.trip, trip.album),
		readSettings()
	]);

	const scenes = tellStory(trip, album.media, pace);

	// At home a screen gets the page without https.
	cookies.set('trip', params.trip, { path: '/', maxAge: YEAR, secure: false });

	return {
		name: trip.name,
		scenes,
		locale,
		next: trips[(index + 1) % trips.length]
	};
};
