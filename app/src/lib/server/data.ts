/** What is kept on disk: the trips, each in its own file, and the settings. */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, parse } from 'node:path';
import { DATA_FOLDER } from '$app/env/private';
import { Settings } from '#lib/story/settings.ts';
import { Trip } from '#lib/trip/trip.ts';

const TRIPS = join(DATA_FOLDER, 'trips');
const SETTINGS = join(DATA_FOLDER, 'settings.json');

/** The names of the files, which are also the addresses of the trips. */
export async function listTrips() {
	if (!existsSync(TRIPS)) return [];

	const files = (await readdir(TRIPS)).map((file) => parse(file));
	return files
		.filter(({ ext }) => ext === '.json')
		.map(({ name }) => name)
		.toSorted();
}

export async function readTrip(id: string) {
	return Trip.parse(await readJson(join(TRIPS, `${id}.json`)));
}

export async function readSettings() {
	return Settings.parse(existsSync(SETTINGS) ? await readJson(SETTINGS) : {});
}

export async function readJson(path: string): Promise<unknown> {
	return JSON.parse(await readFile(path, 'utf8'));
}
