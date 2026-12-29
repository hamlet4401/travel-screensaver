# Travel screensaver

Plays your past trips on a TV: a moving map with the flight, the rides and the walks, and your own photos and videos where you took them. It runs by itself, slowly, one trip after the other.

## Add a trip

A trip is made once out of three things you already have:

- a Google Photos album, shared by link;
- a Google My Maps map with the places, shared by link;
- the Timeline of Google Maps, which an Android phone exports under Settings > Location > Location services > Timeline > Export Timeline data.

With Node 26, in the folder `app`:

```sh
npm install
node scripts/import.ts '<album link>' '<map link>' <Timeline.json> data/trips/<name>.json
```

The import tells which places of the map are not in the Timeline. From then on the file is yours: add such a place, or correct a name, a time or a way of travelling. What can be in it is in [`trip.ts`](app/src/lib/trip/trip.ts). An import never overwrites a file, so remove it first if you want to start again.

New photos in the album come along by themselves. The album is read again while its trip plays, at most once a day, so they show up the next time.

## Play

```sh
npm run dev -- --open
```

It goes on with the trip and the scene where it was. The arrow keys skip: left and right to the previous and the next scene, up and down to the previous and the next scene on the map.

The screen stays on while a trip plays. Browsers only allow that on `localhost` and over https.

To run it without the source, `npm run build` puts everything in `build`, which only needs `package.json` next to it. Start that with `node build`; `PORT` and `DATA_FOLDER` tell where it listens and where the trips are.

## Settings

Optional, in `data/settings.json`. This is the language of dates, distances and names on the map, and how many seconds things stay on the screen, at least 5:

```json
{
	"locale": "nl-BE",
	"pace": {
		"title": 30,
		"day": 30,
		"flight": 120,
		"ride": 60,
		"walk": 30,
		"photo": 45,
		"video": 20
	}
}
```

## How it fits together

| Part                                         | What it does                                                     |
| -------------------------------------------- | ---------------------------------------------------------------- |
| [`app/src/lib/sources`](app/src/lib/sources) | Reads Google Photos, My Maps and Timeline, and finds the roads   |
| [`app/src/lib/trip`](app/src/lib/trip)       | What a trip is, and how one is made out of the sources           |
| [`app/src/lib/story`](app/src/lib/story)     | Tells a trip in scenes: what to show, in which order, how long   |
| [`app/src/lib/player`](app/src/lib/player)   | Plays the scenes, and knows nothing about where they came from   |
| [`app/src/lib/server`](app/src/lib/server)   | Keeps the trips, the settings and a copy of the albums in `data` |

## With thanks to

[OpenFreeMap](https://openfreemap.org) and [OpenStreetMap](https://www.openstreetmap.org/copyright) for the map, [Mapterhorn](https://mapterhorn.com) for the relief, [NASA GIBS](https://www.earthdata.nasa.gov/gibs) for the earth from space, and [Valhalla](https://valhalla.openstreetmap.de) at FOSSGIS for the roads. All of them are free, so be gentle with them.
