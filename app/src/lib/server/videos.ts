/** Keeps the videos of the trips that play as they were filmed, because Google only plays a smaller version. */
import { hash } from 'node:crypto';
import { existsSync, openAsBlob } from 'node:fs';
import { glob, rm, statfs } from 'node:fs/promises';
import { join } from 'node:path';
import { error } from '@sveltejs/kit';
import { DATA_FOLDER } from '$app/env/private';
import { readVideo } from '#lib/sources/google-photos.ts';
import { takenBetween, type Media } from '#lib/trip/album.ts';
import { tryAlbum } from './albums.ts';
import { listPlaying, readTrip, saveFile } from './data.ts';

const VIDEOS = join(DATA_FOLDER, 'videos');

/** In pixels, for the short side. The file of a larger one is huge, and Google plays that one in Full HD. */
const LARGEST = 1080;

/** In bytes, for everything else on the same disk. */
const LEFT_FREE = 5e9;

let turn = Promise.resolve();
let isWaiting = false;

/** Gets what is missing in the background, one after the other, and removes what no longer plays. */
export function keepVideos() {
	if (isWaiting) return;

	isWaiting = true;
	turn = turn.then(update).catch(console.error);
}

export function openVideo(id: string) {
	const file = fileOf(id);
	if (!existsSync(file)) error(404, 'Deze video is er niet.');

	return openAsBlob(file);
}

async function update() {
	isWaiting = false;
	const media = await Promise.all((await listPlaying()).map(mediaOf));
	const kept = media.flat().filter(isKept);
	const videos = new Map(kept.map(({ id, url }) => [fileOf(id), url]));

	for await (const file of glob(join(VIDEOS, '*'))) {
		if (!videos.has(file)) await rm(file);
	}
	for (const [file, url] of videos) {
		// By now other trips can play, and the one that waits knows which.
		if (isWaiting) return;
		if (!existsSync(file) && (await hasRoom())) await copy(url, file).catch(console.error);
	}
}

/** What a trip shows of its album. */
async function mediaOf(id: string) {
	const { album, steps, until } = await readTrip(id);
	const { media } = await tryAlbum(album);
	return takenBetween(media, steps[0].from, until);
}

async function copy(url: string, file: string) {
	await saveFile(file, await readVideo(url));
}

async function hasRoom() {
	const { bavail, bsize } = await statfs(DATA_FOLDER);
	return bavail * bsize > LEFT_FREE;
}

function isKept({ type, width, height }: Media) {
	return type === 'video' && Math.min(width, height) <= LARGEST;
}

function fileOf(id: string) {
	return join(VIDEOS, `${hash('sha1', id)}.mp4`);
}
