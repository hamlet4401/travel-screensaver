import { getMapContext } from 'svelte-maplibre-gl';

/** Gives the map, and the words on it, the light of the day or the evening. */
export function useLight(evening: () => boolean) {
	const context = getMapContext();
	const isDark = $derived(evening());

	$effect(() => {
		const scheme = isDark ? 'dark' : 'light';

		context.waitForStyleLoaded((map) => {
			map.setGlobalStateProperty('evening', isDark);
			map.getContainer().style.colorScheme = scheme;
		});
	});
}
