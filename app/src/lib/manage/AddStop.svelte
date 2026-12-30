<!-- @component Adds a stop, around the photos that were pointed out or at any other time. -->
<script lang="ts">
	import Button from './Button.svelte';
	import Field from './Field.svelte';
	import Form from './Form.svelte';
	import { periodAround } from './period.ts';

	/** When each photo was taken, and which of them were pointed out. */
	type Props = { name: string; times: string[]; picked: number[]; onclose: () => void };
	let { name, times, picked, onclose }: Props = $props();

	const period = $derived(
		picked.length > 0
			? periodAround(times, Math.min(...picked), Math.max(...picked))
			: { from: '', until: '' }
	);
</script>

<Form
	action="?/add"
	onsaved={onclose}
	class="sticky bottom-4 grid max-h-[50dvh] gap-4 overflow-y-auto rounded-xl border border-line bg-panel p-4"
>
	<p>Duid de eerste en de laatste foto aan die je daar nam, of vul de tijd zelf in.</p>
	<div class="grid gap-4 sm:grid-cols-2">
		<div class="sm:col-span-2">
			<Field label="Plaats" name="name" value={name} list="places" required />
		</div>
		<Field label="Van" name="from" value={period.from} type="datetime-local" step="1" required />
		<Field label="Tot" name="until" value={period.until} type="datetime-local" step="1" required />
	</div>
	<div class="flex flex-wrap gap-2">
		<Button main>Voeg toe</Button>
		<Button type="button" onclick={onclose}>Annuleer</Button>
	</div>
</Form>
