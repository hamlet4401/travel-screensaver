import { error, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { resolve } from '$app/paths';
import { forgetAlbum, refreshAlbum, tryAlbum } from '#lib/server/albums.ts';
import { changeTrip, readSettings, readTrip, removeTrip } from '#lib/server/data.ts';
import { readForm } from '#lib/server/form.ts';
import { keepVideos } from '#lib/server/videos.ts';
import { readMap } from '#lib/sources/google-my-maps.ts';
import { createFormat } from '#lib/story/format.ts';
import { dayOf, momentOf } from '#lib/story/story.ts';
import { takenBetween } from '#lib/trip/album.ts';
import { addStop, changeVehicle, leaveOut, rename } from '#lib/trip/edit.ts';
import { endOf, placesOf, Time, Vehicle, type Trip } from '#lib/trip/trip.ts';
import type { Actions, PageServerLoad } from './$types';

const Name = z.string().trim().min(1);

export const load: PageServerLoad = async ({ params }) => {
	const [trip, { locale }] = await Promise.all([readTrip(params.trip), readSettings()]);
	const { media, problem } = await tryAlbum(trip.album);
	const { day, days } = createFormat(locale);

	const photos = media.map(({ type, url, taken }, index) => ({ index, type, url, taken }));
	const steps = trip.steps.map((step, index) => ({
		type: step.type,
		from: step.from,
		name: step.type === 'stop' ? step.name : undefined,
		by: step.type === 'ride' ? step.by : undefined,
		photos: takenBetween(photos, step.from, endOf(trip, index))
	}));
	const [start, end] = [steps[0].from, trip.until].map(Date.parse);

	return {
		name: trip.name,
		album: trip.album,
		map: trip.map,
		period: days(momentOf(steps[0].from), momentOf(trip.until)),
		problem,
		places: placesOf(trip).map(({ name }) => name),
		missing: findMissing(trip),
		times: photos.map(({ taken }) => taken),
		before: photos.filter(({ taken }) => Date.parse(taken) < start),
		days: [...Map.groupBy(steps, ({ from }) => dayOf(from))].map(([date, steps]) => ({
			date,
			name: day(momentOf(steps[0].from)),
			steps
		})),
		after: photos.filter(({ taken }) => Date.parse(taken) >= end)
	};
};

export const actions: Actions = {
	async add({ params, request }) {
		const { name, from, until } = await readForm(
			request,
			z.object({ name: Name, from: z.string(), until: z.string() })
		);
		await changeTrip(params.trip, async (trip) => {
			const [start, end] = [from, until].map((time) => withOffset(trip, time));
			const known = placesOf(trip).find((place) => place.name === name);
			const place = known ?? { name, position: await findPosition(trip, start, end) };
			return addStop(trip, place, start, end);
		});
	},

	async rename({ params, request }) {
		const { from, name } = await readForm(request, z.object({ from: Time, name: Name }));
		await changeTrip(params.trip, (trip) => rename(trip, from, name));
	},

	async leaveOut({ params, request }) {
		const { from } = await readForm(request, z.object({ from: Time }));
		await changeTrip(params.trip, (trip) => leaveOut(trip, from));
	},

	async changeVehicle({ params, request }) {
		const { from, by } = await readForm(
			request,
			z.object({ from: Time, by: z.enum([...Vehicle.options, 'foot']) })
		);
		await changeTrip(params.trip, (trip) => changeVehicle(trip, from, by));
	},

	/** Reads the album and the map again, also when their links stay the same. */
	async change({ params, request }) {
		const { name, album, map } = await readForm(
			request,
			z.object({ name: Name, album: z.url(), map: z.url() })
		);
		const [places, old] = await Promise.all([
			readMap(map),
			readTrip(params.trip),
			refreshAlbum(album)
		]);
		await changeTrip(params.trip, (trip) => ({ ...trip, name, album, map, places }));
		if (old.album !== album) await forgetAlbum(old.album);
		keepVideos();
	},

	async remove({ params }) {
		const { album } = await removeTrip(params.trip);
		await forgetAlbum(album);
		keepVideos();
		redirect(303, resolve('/manage'));
	}
};

/** The names of the places on the map that no step is at. */
function findMissing({ places, steps }: Trip) {
	const visited = new Set(steps.map((step) => step.type === 'stop' && String(step.position)));
	return places.filter(({ position }) => !visited.has(String(position))).map(({ name }) => name);
}

/** What the clock said there, with the offset of the step that lasted then. */
function withOffset({ steps }: Trip, time: string) {
	const step = steps.findLast(({ from }) => from.slice(0, time.length) <= time) ?? steps[0];
	return Time.parse(
		time.padEnd('yyyy-mm-ddThh:mm:ss'.length, ':00') + step.from.slice(-'+hh:mm'.length)
	);
}

async function findPosition({ album }: Trip, from: string, until: string) {
	const { media } = await tryAlbum(album);
	const located = takenBetween(media, from, until).find(({ position }) => position);
	return (
		located?.position ??
		error(400, 'Van deze foto’s is niet bekend waar ze genomen zijn. Kies een plaats van de kaart.')
	);
}
