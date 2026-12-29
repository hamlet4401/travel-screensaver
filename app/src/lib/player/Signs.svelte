<!-- @component The signs of a scene, on the left half of the screen. They wait until those before them are gone. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { takeTurns } from './transitions.ts';

	type Props = { children: Snippet };
	let { children }: Props = $props();
</script>

<div
	class="absolute inset-y-0 left-0 z-1 flex max-w-1/2 flex-col items-start justify-center gap-1 p-[5vmin]"
	transition:takeTurns|global
>
	{@render children()}
</div>
