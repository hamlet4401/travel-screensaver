<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

{@render children()}

<style>
	/* Grows with the screen, so that it can be read from the couch. */
	:global(:root) {
		font-size: 2.2vmin;
	}
</style>
