import { defineConfig } from 'vitest/config';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter()
		})
	],
	build: {
		// The first browsers with light-dark(). For older ones Vite rewrites it, and then the map can no
		// longer have a light of its own.
		cssTarget: ['chrome123', 'firefox120', 'safari17.5']
	},
	test: {
		expect: { requireAssertions: true },
		include: ['src/**/*.test.ts']
	}
});
