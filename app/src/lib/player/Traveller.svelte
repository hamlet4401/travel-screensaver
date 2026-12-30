<!-- @component You on the map, with how you travel. -->
<script lang="ts">
	import { getMapContext, Marker } from 'svelte-maplibre-gl';
	import { fade } from 'svelte/transition';
	import type { Position } from '#lib/trip/trip.ts';
	import { useAngles } from './camera.svelte.ts';
	import type { Model } from './models.ts';
	import { SIZE, takePicture } from './studio.ts';

	type Props = {
		by: Model;
		position: Position;
		/** In degrees from the north. */
		course: number;
		/** Above the ground, in pixels. */
		height: number;
		/** From 0 by day to 1 in the evening. */
		evening: number;
	};
	let { by, position, course, height, evening }: Props = $props();

	const { map } = getMapContext();
	const angles = useAngles();
	const yaw = $derived(round(course - angles.bearing));
	const pitch = $derived(round(angles.pitch));

	/** One traveller stays until the next one has come over it. */
	const TURN = 600;

	/** Takes a new picture as soon as something changes. */
	function show(canvas: HTMLCanvasElement) {
		const pixelRatio = map?.getPixelRatio() ?? 1;
		const picture = takePicture({ by, yaw, pitch, height, evening, pixelRatio });
		canvas.getContext('bitmaprenderer')?.transferFromImageBitmap(picture);
	}

	/** To a quarter of a degree, because you do not see less, and every change takes a new picture. */
	function round(degrees: number) {
		return Math.round(4 * degrees) / 4;
	}
</script>

<Marker lnglat={position} subpixelPositioning>
	{#snippet content()}
		<canvas
			{@attach show}
			style:width="{SIZE}px"
			in:fade|global={{ duration: TURN }}
			out:fade|global={{ delay: TURN, duration: TURN }}
		></canvas>
	{/snippet}
</Marker>
