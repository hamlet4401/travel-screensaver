import { error, redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { listPlaying } from '#lib/server/data.ts';
import type { PageServerLoad } from './$types';

/** Goes on with the trip that played last on this screen, or with the one after it. */
export const load: PageServerLoad = async ({ cookies, url }) => {
	const trips = await listPlaying();
	const after = url.searchParams.get('after');
	const trip = trips.find((id) => (after ? id > after : id === cookies.get('trip'))) ?? trips[0];
	if (!trip) error(404, 'Er speelt nog geen reis. Kies er een bij Onze reizen in Home Assistant.');

	redirect(307, resolve('/(screen)/[trip]', { trip }));
};
