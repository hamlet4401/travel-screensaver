import { redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { resolve } from '$app/paths';
import { getAlbum } from '#lib/server/albums.ts';
import { addTrip, findTrip, readSettings } from '#lib/server/data.ts';
import { readForm } from '#lib/server/form.ts';
import { readMap } from '#lib/sources/google-my-maps.ts';
import { Period } from '#lib/sources/google-timeline.ts';
import { createFormat } from '#lib/story/format.ts';
import { momentOf } from '#lib/story/story.ts';
import { importTrip, nameOf } from '#lib/trip/import.ts';
import type { Actions, PageServerLoad } from './$types';

const Sources = z.object({
	map: z.url(),
	timeline: z.preprocess((text): unknown => JSON.parse(String(text)), z.array(Period))
});

export const load: PageServerLoad = async ({ url }) => {
	const album = await findAlbum(url);
	const [{ title, media }, { locale }] = await Promise.all([getAlbum(album), readSettings()]);
	const [from, until] = [media[0], media[media.length - 1]].map(({ taken }) => taken);

	return {
		name: nameOf(title),
		count: media.length,
		days: createFormat(locale).days(momentOf(from), momentOf(until)),
		from,
		until
	};
};

export const actions: Actions = {
	async default({ request, url }) {
		const album = await findAlbum(url);
		const { map, timeline } = await readForm(request, Sources);
		const pins = await readMap(map);
		const trip = await importTrip(await getAlbum(album), { album, map, pins, timeline });
		redirect(303, resolve('/manage/[trip]', { trip: await addTrip(trip) }));
	}
};

/** The link to the album, unless there is a trip of it already. Then that one opens. */
async function findAlbum({ searchParams }: URL) {
	const album = searchParams.get('album') || redirect(303, resolve('/manage'));
	const trip = await findTrip(album);
	return trip ? redirect(303, resolve('/manage/[trip]', { trip })) : album;
}
