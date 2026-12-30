<!-- @component Photos to point out: the first click marks one, the second all in between, the third starts again. -->
<script lang="ts" module>
	/** A photo or video with its number in the album. */
	export type Photo = Pick<Media, 'type' | 'url' | 'taken'> & { index: number };
</script>

<script lang="ts">
	import Play from '@lucide/svelte/icons/play';
	import type { Media } from '#lib/trip/album.ts';
	import Thumbnail from './Thumbnail.svelte';

	type Props = { photos: Photo[]; picked: number[] };
	let { photos, picked = $bindable() }: Props = $props();

	function pick(index: number) {
		picked = picked.length === 1 ? [...picked, index] : [index];
	}

	function isMarked(index: number) {
		return index >= Math.min(...picked) && index <= Math.max(...picked);
	}
</script>

{#if photos.length > 0}
	<ul class="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-1">
		{#each photos as { index, type, url, taken } (index)}
			<li>
				<button
					type="button"
					aria-pressed={isMarked(index)}
					onclick={() => pick(index)}
					class="relative block w-full cursor-pointer overflow-hidden rounded-md outline-ink transition-opacity hover:opacity-75 aria-pressed:outline-4 aria-pressed:-outline-offset-4 focus-visible:aria-pressed:outline-offset-2"
				>
					<Thumbnail {url} alt="{type === 'video' ? 'Video' : 'Foto'} van {taken.slice(11, 16)}" />
					{#if type === 'video'}
						<Play class="absolute inset-0 m-auto size-6 fill-letter text-letter" />
					{/if}
				</button>
			</li>
		{/each}
	</ul>
{/if}
