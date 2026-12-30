<!-- @component For a page that does not load at all, such as when the server does not answer. -->
<script lang="ts">
	import Button from '#lib/manage/Button.svelte';
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();
</script>

<svelte:head>
	<title>Onze reizen</title>
	<meta http-equiv="refresh" content="60" />
</svelte:head>

<main class="grid min-h-dvh place-content-center justify-items-center gap-6 p-6 text-center">
	<h1 class="text-3xl font-bold text-balance">
		{error.status === 404 ? error.message : 'Deze pagina laadt niet.'}
	</h1>
	<Button onclick={() => location.reload()}>Probeer het opnieuw</Button>
</main>
