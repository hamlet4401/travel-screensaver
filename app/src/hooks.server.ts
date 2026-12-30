import { error } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { MANAGED_FROM } from '$app/env/private';
import { readSettings } from '#lib/server/data.ts';

export { explain as handleError } from '#lib/explain.ts';

export const handle: Handle = async ({ event, resolve }) => {
	const isManaging = event.route.id?.startsWith('/manage');
	if (isManaging && !MANAGED_FROM.includes(event.getClientAddress())) {
		error(403, 'Beheren kan alleen vanuit Home Assistant.');
	}

	const { locale } = await readSettings();
	// A screen starts dark, so that it does not light up the room.
	const scheme = isManaging ? 'light dark' : 'dark';
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', locale).replace('%scheme%', scheme)
	});
};
