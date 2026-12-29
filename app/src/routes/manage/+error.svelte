<!-- @component Says what went wrong, with a way back. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '#lib/manage/Button.svelte';
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();
</script>

<h1 class="text-3xl font-bold text-balance">{error.message}</h1>
<Button href={resolve('/manage')}>Alle reizen</Button>
