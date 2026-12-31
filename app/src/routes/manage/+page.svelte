<!-- @component All trips, how to add one and how fast they play. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '#lib/manage/Button.svelte';
	import Field from '#lib/manage/Field.svelte';
	import Form from '#lib/manage/Form.svelte';
	import Plays from '#lib/manage/Plays.svelte';
	import Section from '#lib/manage/Section.svelte';
	import Thumbnail from '#lib/manage/Thumbnail.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const TEMPOS = [
		['title', 'Titel'],
		['day', 'Dag'],
		['travel', 'Onderweg'],
		['photo', 'Foto'],
		['video', 'Video']
	] as const;
</script>

<h1 class="text-3xl font-bold">Onze reizen</h1>

{#if data.trips.length > 0}
	<ul class="grid gap-4">
		{#each data.trips as trip (trip.id)}
			<li class="flex flex-wrap items-center gap-4 rounded-xl border border-line p-3">
				{#if trip.cover}
					<div class="w-28 overflow-hidden rounded-lg">
						<Thumbnail url={trip.cover} alt="" />
					</div>
				{/if}
				<div class="grid min-w-40 grow basis-0 gap-1">
					<h2 class="text-xl font-semibold">{trip.name}</h2>
					<p class="text-quiet">{trip.days}</p>
					{#if trip.problem}
						<p class="text-alarm">{trip.problem}</p>
					{:else}
						<p class="text-quiet">{trip.count} foto’s en video’s, {trip.duration}</p>
					{/if}
					<Plays trip={trip.id} plays={trip.plays} />
				</div>
				<div class="flex flex-wrap gap-2">
					<Button href={resolve('/(screen)/[trip]', { trip: trip.id })} data-sveltekit-reload>
						Bekijk
					</Button>
					<Button href={resolve('/manage/[trip]', { trip: trip.id })}>Verbeter</Button>
				</div>
			</li>
		{/each}
	</ul>
{:else}
	<p class="text-quiet">
		Nog geen reizen. Voeg er een toe met een gedeeld album van Google Foto’s.
	</p>
{/if}

<Section title="Voeg een reis toe">
	<form action={resolve('/manage/new')} class="grid gap-4">
		<Field
			label="Album"
			hint="De link die je krijgt als je een album deelt in Google Foto’s. Zet daar bij Opties ook Fotolocaties delen aan."
			name="album"
			type="url"
			required
		/>
		<Button main>Volgende</Button>
	</form>
	<Form action="?/open" enctype="multipart/form-data" class="grid gap-4">
		<Field
			label="Of open een reisbestand"
			hint="Bijvoorbeeld uit de map data/trips van de app op je computer."
			name="file"
			type="file"
			accept=".json"
			required
		/>
		<Button>Open</Button>
	</Form>
</Section>

<Section
	title="Tempo"
	hint="Hoeveel seconden alles in beeld blijft. Bij Onderweg is dat het maximum: een korte rit is sneller voorbij."
>
	<Form action="?/setTempo" class="grid gap-4">
		<div class="grid grid-cols-2 gap-4 sm:grid-cols-5">
			{#each TEMPOS as [name, label] (name)}
				<Field {label} {name} value={data.tempo[name]} type="number" min={data.shortest} required />
			{/each}
		</div>
		<Button>Bewaar</Button>
	</Form>
</Section>
