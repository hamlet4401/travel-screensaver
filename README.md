# Travel screensaver

Plays your past trips on a TV: a moving map with the flight, the rides and the walks, and your own photos and videos where you took them. It runs by itself, slowly, one trip after the other.

It is an app for Home Assistant, where you add and correct the trips. How that goes is in [`DOCS.md`](app/DOCS.md), which Home Assistant shows next to the app.

## Install it in Home Assistant

This needs Home Assistant OS on a 64-bit device, such as a Home Assistant Green.

1. The repository is private, so make [a key that can only read](https://github.com/settings/personal-access-tokens/new?name=Home+Assistant&description=Travel+screensaver&expires_in=none&contents=read). Choose **Only select repositories** and then this one. GitHub shows the key only once, so copy it right away.
2. In Home Assistant, go to **Settings > Apps > Install app**. Open **Repositories** in the menu at the top right and add `https://<your name on GitHub>:<key>@github.com/hamlet4401/travel-screensaver`.
3. Open **Travel screensaver** in the list, install it and start it. The device builds the app itself, which takes a few minutes.
4. Turn on **Show in sidebar**.

Keep that key. With another one it is another app to Home Assistant, without your trips.

## Run it on a computer

With Node 26, in the folder `app`:

```sh
npm install
npm run dev -- --open
```

This plays the trips, and `/manage` is where you add and correct them. The arrow keys skip: left and right to the previous and the next scene, up and down to the previous and the next scene on the map.

The screen stays on while a trip plays. Browsers only allow that on `localhost` and over https.

`npm run build` puts everything in `build`, which only needs `package.json` next to it. Start that with `node build`. The [`Dockerfile`](app/Dockerfile) shows what you can set.

## Where the trips are

In the folder `app/data`, and in Home Assistant in the data of the app:

- `trips` has one file per trip, which you can also change by hand. What can be in it is in [`trip.ts`](app/src/lib/trip/trip.ts).
- `albums` has a copy of what is in the albums: links to the photos, not the photos themselves. It can always be made again.
- `settings.json` has the pace, the trips that do not play, and the language of dates, distances and names on the map. That language is only here, such as `"locale": "nl-BE"`.

## How it fits together

| Part                                         | What it does                                                     |
| -------------------------------------------- | ---------------------------------------------------------------- |
| [`app/src/lib/sources`](app/src/lib/sources) | Reads Google Photos, My Maps and Timeline, and finds the roads   |
| [`app/src/lib/trip`](app/src/lib/trip)       | What a trip is, how it is made out of the sources, and corrected |
| [`app/src/lib/story`](app/src/lib/story)     | Tells a trip in scenes: what to show, in which order, how long   |
| [`app/src/lib/player`](app/src/lib/player)   | Plays the scenes, and knows nothing about where they came from   |
| [`app/src/lib/manage`](app/src/lib/manage)   | The building blocks of the pages where you add and correct trips |
| [`app/src/lib/server`](app/src/lib/server)   | Keeps the trips, the settings and a copy of the albums in `data` |

## With thanks to

[OpenFreeMap](https://openfreemap.org) and [OpenStreetMap](https://www.openstreetmap.org/copyright) for the map, [Mapterhorn](https://mapterhorn.com) for the relief, [NASA GIBS](https://www.earthdata.nasa.gov/gibs) for the earth from space, and [Valhalla](https://valhalla.openstreetmap.de) at FOSSGIS for the roads. All of them are free, so be gentle with them.
