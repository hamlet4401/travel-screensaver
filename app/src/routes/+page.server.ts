import { error, redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { listTrips } from '#lib/server/data.ts';
import type { PageServerLoad } from './$types';

/** Goes on with the trip that played last on this screen. */
export const load: PageServerLoad = async ({ cookies }) => {
	const trips = await listTrips();
	const trip = trips.find((id) => id === cookies.get('trip')) ?? trips[0];
	if (!trip) error(404, 'There are no trips yet');

	redirect(307, resolve('/[trip]', { trip }));
};
