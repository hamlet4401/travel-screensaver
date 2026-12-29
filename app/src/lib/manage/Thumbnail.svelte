<!-- @component A photo, or the first image of a video, cut to a small square. -->
<script lang="ts">
	type Props = { url: string; alt: string };
	let { url, alt }: Props = $props();
</script>

<img src="{url}=w240-h240-c" {alt} loading="lazy" class="aspect-square w-full bg-panel" />
