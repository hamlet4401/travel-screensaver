import { openVideo } from '#lib/server/videos.ts';
import type { RequestHandler } from './$types';

/** Gives the part that is asked for. A phone writes the index at the end, and a browser reads that first. */
export const GET: RequestHandler = async ({ params, request }) => {
	const video = await openVideo(params.id);

	const [range, from, until] = request.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/) ?? [];
	const start = Number(from ?? 0);
	const part = video.slice(start, until ? Number(until) + 1 : video.size);

	return new Response(part, {
		status: range ? 206 : 200,
		headers: {
			'accept-ranges': 'bytes',
			'content-length': String(part.size),
			'content-type': 'video/mp4',
			...(range && { 'content-range': `bytes ${start}-${start + part.size - 1}/${video.size}` })
		}
	});
};
