import type { Handle } from '@sveltejs/kit/hooks';
import { readSettings } from '#lib/server/data.ts';

/** Tells the browser in which language the page is. */
export const handle: Handle = async ({ event, resolve }) => {
	const { locale } = await readSettings();

	return resolve(event, { transformPageChunk: ({ html }) => html.replace('%lang%', locale) });
};
