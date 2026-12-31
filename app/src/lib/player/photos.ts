/** How photos and videos come on the screen. */
import type { Scene } from '#lib/story/scene.ts';
import type { Media } from '#lib/trip/album.ts';

const WIDTHS = [1440, 1920, 2880, 3840];

/** How much larger than its place a photo is, as far as the widths go. It moves all the time, and only stays sharp with pixels to spare. */
const SPARE = 1.5;

/** The part of the width that photos take. A portrait photo alone leaves half of the screen to the map. */
export function shareOf(scene: Scene) {
	if (scene.type !== 'media') return 0;

	const [first, second] = scene.media;
	return second || first.width > first.height ? 1 : 0.5;
}

/** Whether the map is in sight. */
export function isOnMap(scene: Scene) {
	return shareOf(scene) < 1;
}

/** A photo, or the first image of a video, in every size that a screen can need. */
export function imageOf({ type, url, width, height }: Media, share: number) {
	const options = type === 'video' ? '-no' : '';

	return {
		sizes: `calc(${SPARE} * max(${100 * share}vw, ${(100 * width) / height}vh))`,
		srcset: WIDTHS.map((size) => `${url}=w${size}${options} ${size}w`).join(', ')
	};
}

/** Gets the images of a scene ready, and tells whether that worked. */
export async function loadImages(scene: Scene) {
	if (scene.type !== 'media') return true;

	const share = shareOf(scene) / scene.media.length;
	const images = scene.media.map((media) => Object.assign(new Image(), imageOf(media, share)));

	return Promise.all(images.map((image) => image.decode())).then(
		() => true,
		() => false
	);
}
