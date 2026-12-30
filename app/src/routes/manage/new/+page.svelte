<!-- @component The map and the Timeline that go with an album. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '#lib/manage/Button.svelte';
	import Field from '#lib/manage/Field.svelte';
	import Form from '#lib/manage/Form.svelte';
	import { readTimeline } from '#lib/sources/google-timeline.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** The rest of the Timeline stays on this device. */
	async function keepDays(formData: FormData) {
		const file = formData.get('timeline') as File;
		try {
			const periods = readTimeline(await file.text(), data.from, data.until);
			formData.set('timeline', JSON.stringify(periods));
		} catch {
			return 'Dit bestand is geen tijdlijn van Google Maps.';
		}
	}
</script>

<div class="grid gap-1">
	<h1 class="text-3xl font-bold text-balance">{data.name}</h1>
	<p class="text-quiet">{data.days}, {data.count} foto’s en video’s</p>
</div>

<Form prepare={keepDays} enctype="multipart/form-data" class="grid gap-6">
	<Field
		label="Kaart"
		hint="De link van je kaart in Google My Maps. Zet bij Delen aan dat iedereen met de link ze mag bekijken."
		name="map"
		type="url"
		required
	/>
	<Field
		label="Tijdlijn"
		hint="Op je Android-telefoon: Instellingen, Locatie, Locatieservices, Tijdlijn, Tijdlijngegevens exporteren. Alleen de dagen van deze reis worden gelezen, de rest blijft op dit toestel."
		name="timeline"
		type="file"
		accept=".json"
		required
	/>
	<p class="text-quiet">
		De reis maken duurt een minuut of langer. Sluit je deze pagina, dan komt ze vanzelf in de lijst.
	</p>
	<div class="flex flex-wrap gap-2">
		<Button main>Maak de reis</Button>
		<Button href={resolve('/manage')}>Annuleer</Button>
	</div>
	<progress
		aria-label="De reis wordt gemaakt"
		class="hidden w-full accent-accent in-[form[aria-busy=true]]:block"
	></progress>
</Form>
