import { cubicInOut } from 'svelte/easing';
import type { TransitionConfig } from 'svelte/transition';

export const FADE = 1500;

/** Goes in the first half of the time and comes in the second, so that two never show at once. */
export const takeTurns: (node: Element) => TransitionConfig = () => ({
	duration: 2 * FADE,
	css: (part) => `opacity: ${2 * part - 1}`
});

/** Opens like a round window from a point on the screen, and closes there again. */
export function open(node: Element, { x, y }: { x: number; y: number }): TransitionConfig {
	const { left, top, right, bottom } = node.getBoundingClientRect();
	const radius = Math.hypot(Math.max(x - left, right - x), Math.max(y - top, bottom - y));

	return {
		duration: 2 * FADE,
		easing: cubicInOut,
		css: (part) => `clip-path: circle(${part * radius}px at ${x - left}px ${y - top}px)`
	};
}

/** Stays where it is until something else has come over it. */
export function stay(): TransitionConfig {
	return { duration: FADE, css: () => 'z-index: 0' };
}
