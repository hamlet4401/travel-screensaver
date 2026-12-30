/** Keeps a copy of each album, so that a screen only waits for Google the very first time. */
import { hash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { isHttpError } from '@sveltejs/kit';
import { DATA_FOLDER } from '$app/env/private';
import { readAlbum } from '#lib/sources/google-photos.ts';
import { Album } from '#lib/trip/album.ts';
import { readJson, saveJson } from './data.ts';

const ALBUMS = join(DATA_FOLDER, 'albums');
const FRESH = 24 * 60 * 60 * 1000;

const refreshing = new Map<string, Promise<Album>>();

/** A copy that an older version of the app made can have another shape, so that one is made again. */
export async function getAlbum(link: string): Promise<Album> {
	const copy = copyOf(link);
	const album = existsSync(copy) && Album.safeParse(await readJson(copy)).data;
	if (!album) return refreshAlbum(link);

	const { mtimeMs } = await stat(copy);
	if (Date.now() - mtimeMs > FRESH) refreshAlbum(link).catch(console.error);

	return album;
}

/** An album without photos when it cannot be read, with the reason why. */
export async function tryAlbum(link: string): Promise<Album & { problem?: string }> {
	try {
		return await getAlbum(link);
	} catch (cause) {
		if (!isHttpError(cause)) throw cause;
		return { title: '', media: [], problem: cause.body.message };
	}
}

/** Once at a time, also when several screens start together. */
export function refreshAlbum(link: string) {
	return refreshing.getOrInsertComputed(link, () =>
		copyAlbum(link).finally(() => refreshing.delete(link))
	);
}

export function forgetAlbum(link: string) {
	return rm(copyOf(link), { force: true });
}

async function copyAlbum(link: string) {
	const album = await readAlbum(link);
	await saveJson(copyOf(link), album);
	return album;
}

function copyOf(link: string) {
	return join(ALBUMS, `${hash('sha1', link)}.json`);
}
