import { redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { resolve } from '$app/paths';
import { getAlbum } from '#lib/server/albums.ts';
import { findTrip, readSettings } from '#lib/server/data.ts';
import { readForm } from '#lib/server/form.ts';
import { makeTrip, progressOf } from '#lib/server/making.ts';
import { readMap } from '#lib/sources/google-my-maps.ts';
import { Period } from '#lib/sources/google-timeline.ts';
import { createFormat } from '#lib/story/format.ts';
import { momentOf } from '#lib/story/story.ts';
import { importTrip, nameOf } from '#lib/trip/import.ts';
import type { Actions, PageServerLoad } from './$types';

const Sources = z.object({
	map: z.url(),
	timeline: z.preprocess((text): unknown => JSON.parse(String(text)), z.array(Period)).optional()
});

export const load: PageServerLoad = async ({ url }) => {
	const { album, isBusy, problem } = await findAlbum(url);
	const [{ title, media }, { locale }] = await Promise.all([getAlbum(album), readSettings()]);
	const [from, until] = [media[0], media[media.length - 1]].map(({ taken }) => taken);

	return {
		name: nameOf(title),
		count: media.length,
		days: createFormat(locale).days(momentOf(from), momentOf(until)),
		from,
		until,
		isBusy,
		problem
	};
};

export const actions: Actions = {
	async default({ request, url }) {
		const { album } = await findAlbum(url);
		const { map, timeline } = await readForm(request, Sources);
		const [pins, photos] = await Promise.all([readMap(map), getAlbum(album)]);
		void makeTrip(album, () => importTrip(photos, { album, map, pins, timeline }));
	}
};

/** The link to the album, and how it goes with its trip. Once there is one, it opens. */
async function findAlbum({ searchParams }: URL) {
	const album = searchParams.get('album') || redirect(303, resolve('/manage'));
	// Asked first, because the trip can be ready a moment later.
	const progress = progressOf(album);
	const trip = await findTrip(album);
	return trip ? redirect(303, resolve('/manage/[trip]', { trip })) : { album, ...progress };
}
