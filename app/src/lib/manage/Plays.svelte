<!-- @component Whether a trip plays on the screen, saved as soon as you change it. -->
<script lang="ts">
	import Form from './Form.svelte';

	type Props = { trip: string; plays: boolean };
	let { trip, plays }: Props = $props();

	let isChecked = $derived(plays);
</script>

<Form action="?/play" onfailed={() => (isChecked = plays)}>
	<input type="hidden" name="trip" value={trip} />
	<label class="flex min-h-11 w-fit cursor-pointer items-center gap-2">
		<input
			type="checkbox"
			name="plays"
			bind:checked={isChecked}
			onchange={({ currentTarget }) => currentTarget.form?.requestSubmit()}
			class="size-5 shrink-0 accent-accent"
		/>
		Speelt af op het scherm
	</label>
</Form>
