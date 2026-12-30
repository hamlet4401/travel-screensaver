import { cubicInOut } from 'svelte/easing';
import { Tween } from 'svelte/motion';
import { getMapContext } from 'svelte-maplibre-gl';
import { DUSK } from './style.ts';

/**
 * Gives the map, and the words on it, the light of the day or the evening. Returns how much evening it
 * is, from 0 to 1.
 */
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

	return Tween.of(() => Number(isDark), { duration: DUSK, easing: cubicInOut });
}
