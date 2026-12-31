/** What is kept on disk: the trips, each in its own file, and the settings. */
import { existsSync } from 'node:fs';
import { glob, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, parse } from 'node:path';
import { error } from '@sveltejs/kit';
import { DATA_FOLDER } from '$app/env/private';
import { Settings } from '#lib/story/settings.ts';
import { Trip } from '#lib/trip/trip.ts';

const TRIPS = join(DATA_FOLDER, 'trips');
const SETTINGS = join(DATA_FOLDER, 'settings.json');

const changing = new Map<string, Promise<unknown>>();

/** The names of the files, which are also the addresses of the trips. */
export async function listTrips() {
	const files = await Array.fromAsync(glob('*.json', { cwd: TRIPS }));
	return files.map((file) => parse(file).name).toSorted();
}

/** The trips that play, one after the other. */
export async function listPlaying() {
	const [trips, { hidden }] = await Promise.all([listTrips(), readSettings()]);
	return trips.filter((id) => !hidden.includes(id));
}

export function setPlaying(id: string, plays: boolean) {
	return changeSettings(({ hidden, ...others }) => {
		const rest = hidden.filter((other) => other !== id);
		return { ...others, hidden: plays ? rest : [...rest, id] };
	});
}

export async function readTrip(id: string) {
	if (!(await listTrips()).includes(id)) error(404, `Er is geen reis met de naam ${id}.`);

	return Trip.parse(await readJson(fileOf(id)));
}

/** The trip that was made from this album, if there is one. */
export async function findTrip(album: string) {
	const ids = await listTrips();
	const trips = await Promise.all(ids.map(readTrip));
	return ids.find((_, index) => trips[index].album === album);
}

/** Gives the name of its file back. */
export function addTrip(trip: Trip) {
	const id = toId(trip);
	return inTurn(fileOf(id), async () => {
		if (existsSync(fileOf(id))) error(409, `De reis ${id} staat er al. Verwijder die eerst.`);

		await saveTrip(id, trip);
		return id;
	});
}

export function changeTrip(id: string, change: (trip: Trip) => Trip | Promise<Trip>) {
	return inTurn(fileOf(id), async () => saveTrip(id, await change(await readTrip(id))));
}

/** If you add it again, it plays. Gives the trip back, because there is more to forget than its file. */
export function removeTrip(id: string) {
	return inTurn(fileOf(id), async () => {
		const trip = await readTrip(id);
		await rm(fileOf(id));
		await setPlaying(id, true);
		return trip;
	});
}

export async function readSettings() {
	return Settings.parse(existsSync(SETTINGS) ? await readJson(SETTINGS) : {});
}

export function changeSettings(change: (settings: Settings) => Settings) {
	return inTurn(SETTINGS, async () =>
		saveJson(SETTINGS, Settings.parse(change(await readSettings())))
	);
}

export async function readJson(path: string): Promise<unknown> {
	return JSON.parse(await readFile(path, 'utf8'));
}

export function saveJson(path: string, content: unknown) {
	return saveFile(path, JSON.stringify(content));
}

/** Writes beside the old file first, so that there is always a whole one, also after a power cut. */
export async function saveFile(path: string, content: string | AsyncIterable<Uint8Array>) {
	await mkdir(dirname(path), { recursive: true });
	await writeFile(`${path}.new`, content, { flush: true });
	await rename(`${path}.new`, path);
}

/** One change of a file after the other, so that none gets lost. */
function inTurn<T>(path: string, change: () => Promise<T>) {
	const last = changing.get(path) ?? Promise.resolve();
	const changed = last.catch(() => {}).then(change);
	changing.set(path, changed);
	return changed;
}

function saveTrip(id: string, trip: Trip) {
	return saveJson(fileOf(id), Trip.parse(trip));
}

function fileOf(id: string) {
	return join(TRIPS, `${id}.json`);
}

/** Starts with the date, so that the files stand in the order you travelled. */
function toId({ name, steps }: Trip) {
	const day = steps[0].from.slice(0, 'yyyy-mm-dd'.length);
	const words =
		name
			.normalize('NFD')
			.replace(/\p{M}/gu, '')
			.toLowerCase()
			.match(/[a-z\d]+/g) ?? [];

	return [day, ...words].join('-');
}
