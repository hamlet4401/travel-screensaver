/** What is kept on disk: the trips, each in its own file, and the settings. */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, parse } from 'node:path';
import { error } from '@sveltejs/kit';
import { DATA_FOLDER } from '$app/env/private';
import { Settings } from '#lib/story/settings.ts';
import { Trip } from '#lib/trip/trip.ts';

const TRIPS = join(DATA_FOLDER, 'trips');
const SETTINGS = join(DATA_FOLDER, 'settings.json');

const changing = new Map<string, Promise<void>>();

/** The names of the files, which are also the addresses of the trips. */
export async function listTrips() {
	if (!existsSync(TRIPS)) return [];

	const files = (await readdir(TRIPS)).map((file) => parse(file));
	return files
		.filter(({ ext }) => ext === '.json')
		.map(({ name }) => name)
		.toSorted();
}

/** The trips that play, one after the other. */
export async function listPlaying() {
	const [trips, { hidden }] = await Promise.all([listTrips(), readSettings()]);
	return trips.filter((id) => !hidden.includes(id));
}

export async function readTrip(id: string) {
	if (!(await listTrips()).includes(id)) error(404, `Er is geen reis met de naam ${id}.`);

	return Trip.parse(await readJson(fileOf(id)));
}

export async function addTrip(trip: Trip) {
	const id = toId(trip);
	if (existsSync(fileOf(id))) error(409, `De reis ${id} staat er al. Verwijder die eerst.`);

	await saveTrip(id, trip);
	return id;
}

export function saveTrip(id: string, trip: Trip) {
	return saveJson(fileOf(id), Trip.parse(trip));
}

export function changeTrip(id: string, change: (trip: Trip) => Trip | Promise<Trip>) {
	return inTurn(fileOf(id), async () => saveTrip(id, await change(await readTrip(id))));
}

export function removeTrip(id: string) {
	return rm(fileOf(id));
}

export async function readSettings() {
	return Settings.parse(existsSync(SETTINGS) ? await readJson(SETTINGS) : {});
}

export function changeSettings(change: (settings: Settings) => Settings) {
	return inTurn(SETTINGS, async () => saveJson(SETTINGS, change(await readSettings())));
}

export async function readJson(path: string): Promise<unknown> {
	return JSON.parse(await readFile(path, 'utf8'));
}

/** Writes beside the old file first, so that there is always a whole one. */
export async function saveJson(path: string, content: unknown) {
	await mkdir(dirname(path), { recursive: true });
	await writeFile(`${path}.new`, JSON.stringify(content));
	await rename(`${path}.new`, path);
}

/** One change of a file after the other, so that none gets lost. */
function inTurn(path: string, change: () => Promise<void>) {
	const last = changing.get(path) ?? Promise.resolve();
	const changed = last.catch(() => {}).then(change);
	changing.set(path, changed);
	return changed;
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
			.toLowerCase()
			.match(/[a-z\d]+/g) ?? [];

	return [day, ...words].join('-');
}
