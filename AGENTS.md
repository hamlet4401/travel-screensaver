# Travel screensaver

[README.md](README.md) tells what it does and how the parts fit together, [PRODUCT.md](PRODUCT.md) who it is for, and [DESIGN.md](DESIGN.md) how it looks. What people read about it in Home Assistant is in `app`: `README.md`, `DOCS.md` and `CHANGELOG.md`.

- Compact and simple: the least code that works and speaks for itself. Nothing hard-coded, no workarounds where there is an official way.
- The player takes nothing from the other parts but the types in `scene.ts`, `trip.ts` and `album.ts`, and `format.ts` for dates. Keep it that way, so that it can be redone without touching the rest.
- Words are in Dutch: the few in the player, the pages in `manage`, and every error that people can see. Dates and the names on the map are in the language of the settings.
- A trip file of before must keep fitting `trip.ts`, because people corrected it by hand.
- Home Assistant shows the pages under a path that it makes up. So every link goes through `resolve()`, and every form posts to its own page.
- Svelte 5 and SvelteKit 3, without anything deprecated. The Svelte plugin in `opencode.jsonc` has the current documentation and `svelte-autofixer`; use both.
- `app/data` is private and stays out of Git. Tests use made-up places.
- Test how data is converted, and judge the pages and the player on the screen.
- Ask the free map services no more than needed: one request per second to Valhalla, and keep the answer in the trip.
- Before a commit, in `app`: `npm run check`, `npm run lint` and `npm test`. Commit messages are one line, `type(scope): description`. GitHub does the same on every push, and builds the app for both kinds of devices.
- Home Assistant only offers an update when `version` in `config.yaml` goes up. Say in `CHANGELOG.md` what is new.
