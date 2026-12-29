# Travel screensaver

[README.md](README.md) tells what it does and how the parts fit together, [PRODUCT.md](PRODUCT.md) who it is for, and [DESIGN.md](DESIGN.md) how it looks.

- Compact and simple: the least code that works and speaks for itself. Nothing hard-coded, no workarounds where there is an official way.
- The player takes nothing from the other parts but the types in `scene.ts`, `trip.ts` and `album.ts`. Keep it that way, so that it can be redone without touching the rest.
- No words in the components. Everything on the screen comes from the trip or from `Intl`, in the language of the settings. Only errors are in English.
- Svelte 5 and SvelteKit 3, without anything deprecated. The Svelte plugin in `opencode.jsonc` has the current documentation and `svelte-autofixer`; use both.
- `app/data` is private and stays out of Git. Tests use made-up places.
- Test how data is converted, and judge the player on the screen.
- Ask the free map services no more than needed: one request per second to Valhalla, and keep the answer in the trip.
- Before a commit, in `app`: `npm run check`, `npm run lint` and `npm test`. Commit messages are one line, `type(scope): description`.
