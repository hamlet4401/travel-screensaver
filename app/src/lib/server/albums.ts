/** Keeps a copy of each album, so that a screen only waits for Google the very first time. */
import { existsSync } from 'node:fs';
import { mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DATA_FOLDER } from '$app/env/private';
import { readAlbum } from '#lib/sources/google-photos.ts';
import { Album } from '#lib/trip/album.ts';
import { readJson } from './data.ts';

const ALBUMS = join(DATA_FOLDER, 'albums');
const FRESH = 24 * 60 * 60 * 1000;

const refreshing = new Map<string, Promise<Album>>();

export async function getAlbum(id: string, link: string): Promise<Album> {
	const copy = join(ALBUMS, `${id}.json`);
	if (!existsSync(copy)) return refresh(copy, link);

	const { mtimeMs } = await stat(copy);
	if (Date.now() - mtimeMs > FRESH) refresh(copy, link).catch(console.error);

	return Album.parse(await readJson(copy));
}

/** Once at a time, also when several screens start together. */
function refresh(copy: string, link: string) {
	return refreshing.getOrInsertComputed(copy, () =>
		save(copy, link).finally(() => refreshing.delete(copy))
	);
}

/** Writes beside the old copy first, so that there is always a whole one. */
async function save(copy: string, link: string) {
	const album = await readAlbum(link);

	await mkdir(ALBUMS, { recursive: true });
	await writeFile(`${copy}.new`, JSON.stringify(album));
	await rename(`${copy}.new`, copy);
	return album;
}
