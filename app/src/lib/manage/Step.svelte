<!-- @component Being somewhere or going somewhere, which opens to correct it. -->
<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import type { Vehicle } from '#lib/trip/trip.ts';
	import VehicleIcon from '#lib/VehicleIcon.svelte';
	import Button from './Button.svelte';
	import Field from './Field.svelte';
	import Form from './Form.svelte';

	/** Either the name of the place, or the vehicle that takes you there. */
	type Props = { from: string; name?: string; by?: Vehicle };
	let { from, name, by }: Props = $props();

	const WAYS: Record<Vehicle | 'foot', string> = {
		plane: 'Vliegtuig',
		bus: 'Bus',
		car: 'Auto',
		train: 'Trein',
		tram: 'Tram',
		metro: 'Metro',
		ferry: 'Veerboot',
		bike: 'Fiets',
		motorbike: 'Motor',
		foot: 'Te voet'
	};
	const ways = Object.entries(WAYS) as [Vehicle | 'foot', string][];
</script>

<details name="step">
	<summary
		class="grid min-h-11 cursor-pointer grid-cols-[3rem_1fr_auto] items-center gap-2 transition-opacity hover:opacity-75"
	>
		<time datetime={from} class="text-quiet">{from.slice(11, 16)}</time>
		<span class="flex items-center gap-2 font-semibold">
			{#if by}
				<VehicleIcon {by} class="size-5" />
				{WAYS[by]}
			{:else}
				{name}
			{/if}
		</span>
		<Pencil class="size-4 text-quiet" aria-label="Verbeter" />
	</summary>

	{#if by}
		<Form action="?/changeVehicle" class="grid gap-4 rounded-xl bg-panel p-4">
			<input type="hidden" name="from" value={from} />
			<div class="flex flex-wrap gap-2">
				{#each ways as [way, word] (way)}
					<Button name="by" value={way} aria-pressed={way === by}>
						<VehicleIcon by={way} class="size-5" />
						{word}
					</Button>
				{/each}
			</div>
		</Form>
	{:else}
		<Form action="?/rename" class="grid gap-4 rounded-xl bg-panel p-4">
			<input type="hidden" name="from" value={from} />
			<Field
				label="Plaats"
				hint="Kies een andere plaats van de kaart, of geef deze plaats overal een nieuwe naam."
				name="name"
				value={name}
				list="places"
				required
			/>
			<div class="flex flex-wrap gap-2">
				<Button main>Bewaar</Button>
				<Button formaction="?/leaveOut" formnovalidate>Laat weg</Button>
			</div>
		</Form>
	{/if}
</details>
