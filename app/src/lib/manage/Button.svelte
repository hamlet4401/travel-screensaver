<!-- @component A button, or a link that looks like one. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	type Props = (HTMLButtonAttributes | HTMLAnchorAttributes) & {
		/** What people come to do, once per form at most. */
		main?: boolean;
		children: Snippet;
	};
	let { main = false, children, ...rest }: Props = $props();
</script>

<svelte:element
	this={'href' in rest ? 'a' : 'button'}
	{...rest}
	class={[
		'flex min-h-11 w-fit items-center gap-2 rounded-lg border px-4 font-semibold transition-colors',
		'in-aria-busy:cursor-progress in-aria-busy:opacity-50 aria-pressed:border-sign aria-pressed:bg-sign aria-pressed:text-letter',
		main ? 'border-sign bg-sign text-letter hover:bg-sign/85' : 'border-line hover:bg-panel'
	]}
>
	{@render children()}
</svelte:element>
