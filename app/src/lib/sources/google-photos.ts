/**
 * Reads a shared Google Photos album.
 *
 * Google has no official way to do this, so we ask the same questions as the
 * album's own web page. Everything that knows about that lives in this file.
 */
import { error } from '@sveltejs/kit';
import { z } from 'zod';
import { Album } from '#lib/trip/album.ts';
import { localTime } from '#lib/trip/trip.ts';
import { request } from './request.ts';

const WEBSITE = 'Google Foto’s';
const LIST_ITEMS = 'snAcKc';
const GET_DETAILS = 'fDcn4b';
const DETAILS_PER_REQUEST = 50;
const VIDEO_FIELD = '76647426';

export async function readAlbum(link: string): Promise<Album> {
	const { ok, url } = await request(WEBSITE, link);
	const { pathname, searchParams } = new URL(url);
	const key = searchParams.get('key');
	const [, page, id] = pathname.split('/');
	if (!ok || page !== 'share') {
		error(400, `${WEBSITE} toont dit album niet. Deel het en gebruik de link die je dan krijgt.`);
	}

	const listed: unknown[] = [];
	let title: unknown;
	let nextPage: unknown = null;
	do {
		const [answer] = await ask(LIST_ITEMS, [[id, nextPage, null, key]]);
		listed.push(...z.array(z.unknown()).parse(dig(answer, 1) ?? []));
		title = dig(answer, 3, 1);
		nextPage = dig(answer, 2);
	} while (nextPage);
	if (listed.length === 0) error(400, 'In dit album staan nog geen foto’s.');

	const subjects = listed.map((item) => [dig(item, 0), 1, key]);
	const batches = Array.from(
		{ length: Math.ceil(subjects.length / DETAILS_PER_REQUEST) },
		(_, index) => subjects.slice(index * DETAILS_PER_REQUEST, (index + 1) * DETAILS_PER_REQUEST)
	);
	const details = (await Promise.all(batches.map((batch) => ask(GET_DETAILS, batch)))).flat();

	return Album.parse({
		title: title || 'Reis zonder naam',
		media: listed
			.map((item, index) => toMedia(item, details[index]))
			.toSorted((one, other) => Date.parse(one.taken) - Date.parse(other.taken))
	});
}

/** The file as it was filmed, while the page itself plays a smaller version. */
export async function readVideo(url: string) {
	const { body, headers } = await request(WEBSITE, `${url}=dv`);
	if (!body || !headers.get('content-type')?.startsWith('video/')) {
		error(502, `${WEBSITE} geeft deze video niet.`);
	}
	return body;
}

function toMedia(listed: unknown, details: unknown) {
	const [latitude, longitude] = z.array(z.number()).parse(dig(details, 0, 9, 0) ?? []);
	const video = z.record(z.string(), z.unknown()).parse(z.array(z.unknown()).parse(listed).at(-1))[
		VIDEO_FIELD
	];

	return {
		id: dig(listed, 0),
		type: video ? 'video' : 'photo',
		url: dig(listed, 1, 0),
		width: dig(listed, 1, 1),
		height: dig(listed, 1, 2),
		taken: localTime(Number(dig(listed, 2)), Number(dig(listed, 4))),
		seconds: video ? Number(dig(video, 0)) / 1000 : undefined,
		position: latitude && longitude ? [longitude / 1e7, latitude / 1e7] : undefined
	};
}

/** Asks one question about several things at once. The answers are in the same order, also when one is missing. */
async function ask(question: string, subjects: unknown[]) {
	const calls = subjects.map((subject, index) => [
		question,
		JSON.stringify(subject),
		null,
		String(index)
	]);
	const response = await request(
		WEBSITE,
		`https://photos.google.com/_/PhotosUi/data/batchexecute?rpcids=${question}&rt=c`,
		{ method: 'POST', body: new URLSearchParams({ 'f.req': JSON.stringify([calls]) }) }
	);
	if (!response.ok) error(502, `${WEBSITE} antwoordt niet zoals verwacht.`);

	const answers: unknown[] = subjects.map(() => undefined);
	for (const line of (await response.text()).split('\n')) {
		if (!line.startsWith('[[')) continue;
		for (const row of JSON.parse(line) as unknown[]) {
			if (dig(row, 0) === 'wrb.fr') answers[Number(dig(row, 6))] = JSON.parse(String(dig(row, 2)));
		}
	}
	return answers;
}

/** Follows a path into nested lists, the only shape Google answers in. */
function dig(value: unknown, ...path: number[]) {
	return path.reduce<unknown>(
		(inner, index) => (Array.isArray(inner) ? (inner[index] as unknown) : undefined),
		value
	);
}
