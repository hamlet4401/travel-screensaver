<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

{@render children()}

<style>
	/* For the stage of the player, which is fitted to the screen as a whole. */
	:global(:root) {
		font-size: 24px;
	}
</style>
