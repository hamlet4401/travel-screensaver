<!-- @component A trip step by step, to correct what the Timeline got wrong. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import AddStop from '#lib/manage/AddStop.svelte';
	import Button from '#lib/manage/Button.svelte';
	import Field from '#lib/manage/Field.svelte';
	import Form from '#lib/manage/Form.svelte';
	import Photos from '#lib/manage/Photos.svelte';
	import Section from '#lib/manage/Section.svelte';
	import Step from '#lib/manage/Step.svelte';
	import type { PageProps } from './$types';

	let { data, params }: PageProps = $props();

	let picked = $state<number[]>([]);
	let place = $state<string>();

	function stopAdding() {
		picked = [];
		place = undefined;
	}
</script>

<div class="grid gap-4">
	<div class="grid gap-1">
		<h1 class="text-3xl font-bold text-balance">{data.name}</h1>
		<p class="text-quiet">{data.period}</p>
		{#if data.problem}
			<p class="text-alarm">{data.problem}</p>
		{/if}
	</div>
	<div class="flex flex-wrap gap-2">
		<Button href={resolve('/(screen)/[trip]', { trip: params.trip })} data-sveltekit-reload>
			Bekijk
		</Button>
		<Button href={resolve('/manage')}>Alle reizen</Button>
	</div>
</div>

{#if data.missing.length > 0}
	<Section
		title="Nog niet in de reis"
		hint="Deze plaatsen staan op je kaart, maar volgens de tijdlijn was je er niet. Kies er een om ze toe te voegen."
	>
		<div class="flex flex-wrap gap-2">
			{#each data.missing as name (name)}
				<Button aria-pressed={place === name} onclick={() => (place = name)}>{name}</Button>
			{/each}
		</div>
	</Section>
{/if}

{#if data.before.length > 0}
	<Section title="Voor de reis" hint="Deze foto’s spelen niet mee.">
		<Photos photos={data.before} bind:picked />
	</Section>
{/if}

{#each data.days as { date, name, steps } (date)}
	<Section title={name}>
		<ol class="grid gap-4">
			{#each steps as { photos, ...step } (step.from + (step.name ?? step.by))}
				<li class="grid gap-1">
					<Step {...step} />
					<Photos {photos} bind:picked />
				</li>
			{/each}
		</ol>
	</Section>
{/each}

{#if data.after.length > 0}
	<Section title="Na de reis" hint="Deze foto’s spelen niet mee.">
		<Photos photos={data.after} bind:picked />
	</Section>
{/if}

<Section title="Album en kaart" hint="Bij het bewaren worden ze allebei opnieuw gelezen.">
	<Form action="?/change" class="grid gap-4">
		<Field label="Naam" name="name" value={data.name} required />
		<Field label="Album" name="album" value={data.album} type="url" required />
		<Field label="Kaart" name="map" value={data.map} type="url" required />
		<Button>Bewaar</Button>
	</Form>
</Section>

<details>
	<summary class="w-fit cursor-pointer font-semibold">Verwijder deze reis</summary>
	<Form action="?/remove" class="grid gap-4 pt-4">
		<p>Alles wat je hier verbeterde is dan weg. Het album en de kaart blijven bij Google staan.</p>
		<Button>Verwijder</Button>
	</Form>
</details>

{#if place !== undefined || picked.length > 0}
	<AddStop name={place ?? ''} times={data.times} {picked} onclose={stopAdding} />
{/if}

<datalist id="places">
	{#each data.places as name (name)}
		<option value={name}></option>
	{/each}
</datalist>
