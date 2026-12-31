<!-- @component You on the map, with how you travel. -->
<script lang="ts">
	import { getMapContext, Marker } from 'svelte-maplibre-gl';
	import { fade } from 'svelte/transition';
	import { usePitch } from './camera.svelte.ts';
	import type { Spot } from './journey.ts';
	import type { Model } from './models/index.ts';
	import { SIZE, takePicture } from './studio.ts';

	type Props = {
		by: Model;
		spot: Spot;
		/** From 0 by day to 1 in the evening. */
		evening: number;
	};
	let { by, spot, evening }: Props = $props();

	const { map } = getMapContext();
	const tilt = usePitch();
	const { position, height, strides, reach } = $derived(spot);
	const yaw = $derived(round(spot.course));
	const pitch = $derived(round(tilt.current));

	/** One traveller stays until the next one has come over it. */
	const TURN = 600;

	/** Takes a new picture as soon as something changes. */
	function show(canvas: HTMLCanvasElement) {
		const pixelRatio = map?.getPixelRatio() ?? 1;
		const picture = takePicture({ by, yaw, pitch, height, strides, reach, evening, pixelRatio });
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
			width={SIZE}
			height={SIZE}
			in:fade|global={{ duration: TURN }}
			out:fade|global={{ delay: TURN, duration: TURN }}
		></canvas>
	{/snippet}
</Marker>
