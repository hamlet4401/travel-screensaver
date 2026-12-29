import { error, redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { listPlaying } from '#lib/server/data.ts';
import type { PageServerLoad } from './$types';

/** Goes on with the trip that played last on this screen. */
export const load: PageServerLoad = async ({ cookies }) => {
	const trips = await listPlaying();
	const trip = trips.find((id) => id === cookies.get('trip')) ?? trips[0];
	if (!trip) error(404, 'Er zijn nog geen reizen om af te spelen.');

	redirect(307, resolve('/(screen)/[trip]', { trip }));
};
