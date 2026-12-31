<!-- @component A photo or a video that fills its frame and slowly passes by, so that all of it gets seen. -->
<script lang="ts">
	import type { Media } from '#lib/trip/album.ts';
	import { imageOf } from './photos.ts';

	type Props = { media: Media; share: number; seconds: number; back: boolean };
	let { media, share, seconds, back }: Props = $props();

	let isPlaying = $state(false);
</script>

<div class="frame">
	<div
		class={['picture', { back }]}
		style:--ratio={media.width / media.height}
		style:--seconds="{seconds}s"
	>
		<img class="size-full" {...imageOf(media, share)} alt="" />
		{#if media.type === 'video'}
			<!-- Comes softly over its first image, because Google makes that one lighter. -->
			<video
				class={[
					'absolute inset-0 size-full transition-opacity duration-1000',
					{ 'opacity-0': !isPlaying }
				]}
				autoplay
				loop
				muted
				playsinline
				onplaying={() => (isPlaying = true)}
			>
				<source src="{media.url}=m37" type="video/mp4" />
				<source src="{media.url}=m22" type="video/mp4" />
			</video>
		{/if}
	</div>
</div>

<style>
	.frame {
		flex: 1;
		overflow: hidden;
		container-type: size;
	}

	.picture {
		position: relative;
		width: max(100cqw, 100cqh * var(--ratio));
		aspect-ratio: var(--ratio);
		transform-origin: 0 0;
		animation: pass var(--seconds) linear both;
	}

	.back {
		animation-direction: reverse;
	}

	@keyframes pass {
		to {
			transform: translate(calc(100cqw - 108%), calc(100cqh - 108%)) scale(1.08);
		}
	}

	@media (prefers-reduced-motion) {
		.picture {
			animation: none;
			translate: calc(50cqw - 50%) calc(50cqh - 50%);
		}
	}
</style>
