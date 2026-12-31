import { error, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { resolve } from '$app/paths';
import { tryAlbum } from '#lib/server/albums.ts';
import {
	addTrip,
	changeSettings,
	listTrips,
	readSettings,
	readTrip,
	setPlaying
} from '#lib/server/data.ts';
import { readForm } from '#lib/server/form.ts';
import { keepVideos } from '#lib/server/videos.ts';
import { createFormat } from '#lib/story/format.ts';
import { Tempo, SHORTEST, type Settings } from '#lib/story/settings.ts';
import { momentOf, tellStory } from '#lib/story/story.ts';
import { Trip } from '#lib/trip/trip.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [ids, settings] = await Promise.all([listTrips(), readSettings()]);
	const trips = await Promise.all(ids.map((id) => describe(id, settings)));

	return { trips, tempo: settings.tempo, shortest: SHORTEST };
};

export const actions: Actions = {
	async play({ request }) {
		const { trip, plays } = await readForm(
			request,
			z.object({ trip: z.string(), plays: z.string().optional() })
		);
		await setPlaying(trip, Boolean(plays));
		keepVideos();
	},

	async open({ request }) {
		const { file } = await readForm(request, z.object({ file: z.file() }));
		const trip = await file
			.text()
			.then((text) => Trip.parse(JSON.parse(text)))
			.catch(() => error(400, 'Dit is geen reisbestand.'));
		redirect(303, resolve('/manage/[trip]', { trip: await addTrip(trip) }));
	},

	async setTempo({ request }) {
		const tempo = await readForm(request, Tempo);
		await changeSettings((settings) => ({ ...settings, tempo }));
	}
};

/** What there is to see and how long that takes. */
async function describe(id: string, { locale, tempo, hidden }: Settings) {
	const trip = await readTrip(id);
	const { media, problem } = await tryAlbum(trip.album);
	const scenes = tellStory(trip, media, tempo);
	const shown = scenes.flatMap((scene) => (scene.type === 'media' ? scene.media : []));
	const seconds = Math.round(scenes.reduce((total, scene) => total + scene.seconds, 0));

	return {
		id,
		name: trip.name,
		days: createFormat(locale).days(momentOf(trip.steps[0].from), momentOf(trip.until)),
		plays: !hidden.includes(id),
		cover: shown[0]?.url,
		count: shown.length,
		duration: Temporal.Duration.from({ seconds })
			.round({ largestUnit: 'hour', smallestUnit: 'minute' })
			.toLocaleString(locale, { style: 'long' }),
		problem
	};
}
