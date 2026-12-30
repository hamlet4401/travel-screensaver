<!-- @component Words at the lower left. A soft glow keeps them clear of what is behind them. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { takeTurns } from './transitions.ts';

	type Props = { title: string; children: Snippet };
	let { title, children }: Props = $props();
</script>

<div
	class="glowing absolute bottom-0 left-0 z-1 flex max-w-full flex-col gap-3 px-18 pb-16"
	transition:takeTurns|global
>
	<h1
		class="max-w-225 text-[min(6rem,15cqi)] leading-none font-semibold tracking-tight text-balance wrap-break-word first-letter:uppercase"
	>
		{title}
	</h1>
	<div
		class="max-w-225 text-4xl text-quiet tabular-nums transition-colors duration-2000 first-letter:uppercase"
	>
		{@render children()}
	</div>
</div>

<style>
	.glowing::before {
		content: '';
		position: absolute;
		inset: -260px -420px 0 0;
		z-index: -1;
		background: var(--color-page);
		mask: radial-gradient(
			farthest-side at 0 100%,
			rgb(0 0 0 / 0.96) 40%,
			rgb(0 0 0 / 0.8) 60%,
			rgb(0 0 0 / 0.45) 76%,
			rgb(0 0 0 / 0.14) 89%,
			transparent
		);
		transition: background 2s;
	}
</style>
