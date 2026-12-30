<!-- @component The map and the Timeline that go with an album. -->
<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Button from '#lib/manage/Button.svelte';
	import Field from '#lib/manage/Field.svelte';
	import Form from '#lib/manage/Form.svelte';
	import { readTimeline } from '#lib/sources/google-timeline.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const PAUSE_BETWEEN_LOOKS = 2000;

	/** Looks again after every answer, until the trip is ready. Then it opens. */
	$effect(() => {
		if (!data.isBusy) return;

		const timer = setTimeout(() => void refreshAll(), PAUSE_BETWEEN_LOOKS);
		return () => clearTimeout(timer);
	});

	/** The rest of the Timeline stays on this device. */
	async function keepDays(formData: FormData) {
		const file = formData.get('timeline') as File;
		formData.delete('timeline');
		if (file.size === 0) return;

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
	{#if data.problem}
		<p role="alert" class="text-alarm">{data.problem}</p>
	{/if}
</div>

{#if data.isBusy}
	<div class="grid gap-4">
		<p tabindex="-1" {@attach (text: HTMLElement) => text.focus()}>
			De reis wordt gemaakt. Dat duurt een minuut of langer, en dan opent ze vanzelf. Je hoeft er
			niet bij te blijven, straks staat ze ook in de lijst.
		</p>
		<progress aria-label="De reis wordt gemaakt" class="w-full accent-accent"></progress>
		<Button href={resolve('/manage')}>Alle reizen</Button>
	</div>
{/if}

<Form prepare={keepDays} hidden={data.isBusy} enctype="multipart/form-data" class="grid gap-6">
	<Field
		label="Kaart"
		hint="De link van je kaart in Google My Maps. Zet bij Delen aan dat iedereen met de link ze mag bekijken."
		name="map"
		type="url"
		required
	/>
	<Field
		label="Tijdlijn"
		hint="Mag leeg blijven, maar dan zeggen alleen de foto’s waar je was. Op je Android-telefoon: Instellingen, Locatie, Locatieservices, Tijdlijn, Tijdlijngegevens exporteren. Alleen de dagen van deze reis worden gelezen, de rest blijft op dit toestel."
		name="timeline"
		type="file"
		accept=".json"
	/>
	<div class="flex flex-wrap gap-2">
		<Button main>Maak de reis</Button>
		<Button href={resolve('/manage')}>Annuleer</Button>
	</div>
</Form>
