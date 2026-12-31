# Travel screensaver

Relive your trips on a TV. A map shows the flight, the rides and the walks the way you went, and your own photos and videos open on the spot where you took them. It runs by itself, one trip after the other.

It is an app for Home Assistant. A trip is made out of an album in Google Photos, a map in Google My Maps with the places you went to, and the Timeline of your phone if you have it. The app finds out where you were and how you got there, so you only correct what Google got wrong.

## Set it up

You need Home Assistant OS on a 64-bit device, such as a Home Assistant Green.

1. **Install the app.** Press this button, and then choose **Add**, **Install** and **Start**. Your device builds the app itself, which takes a few minutes.

   [![Show app on my Home Assistant](https://my.home-assistant.io/badges/supervisor_app.svg)](https://my.home-assistant.io/redirect/supervisor_app/?app=06ae4a1e_travel_screensaver&repository_url=https%3A%2F%2Fgithub.com%2Fhamlet4401%2Ftravel-screensaver.git)

   Turn on **Show in sidebar**. The app is called **Onze reizen** there, and its pages are in Dutch.

2. **Share the album of a trip.** Open it in Google Photos and choose **Share**. Turn on **Share photo locations** at **Options**, and then choose **Create link**.

3. **Make a map with the places.** Do that in [Google My Maps](https://www.google.com/maps/d/), with a pin for every place you went to, the airports too. Choose **Share** and let everyone with the link view it.

4. **Add the trip.** Open **Onze reizen** and paste the link of the album at **Voeg een reis toe**. The app asks for the map, and for the Timeline if you have it. A minute or two later the trip is there.

5. **Play it on a screen.** Open `http://<address of Home Assistant>:8099` on the TV, such as `http://192.168.1.20:8099`.

More about every step is in [`DOCS.md`](app/DOCS.md), which Home Assistant shows next to the app: how to get the Timeline, what to put on the map, and how to correct a trip.

If the button does not work, go to **Settings > Apps > Install app**, open **Repositories** in the menu at the top right and add `https://github.com/hamlet4401/travel-screensaver.git`. **Travel screensaver** is then in the list.

When there is a new version, Home Assistant offers it as an update. Your trips stay.

## Run it on a computer

With Node 26, in the folder `app`:

```sh
npm install
npm run dev -- --open
```

This plays the trips, and `/manage` is where you add and correct them. The arrow keys skip: left and right to the previous and the next scene, up and down to the previous and the next scene on the map.

`npm run build` puts everything in `build`, which only needs `package.json` next to it. Start that with `node build`. The [`Dockerfile`](app/Dockerfile) shows what you can set.

## Where the trips are

In the folder `app/data`, and in Home Assistant in the data of the app:

- `trips` has one file per trip, which you can also change by hand. What can be in it is in [`trip.ts`](app/src/lib/trip/trip.ts).
- `albums` has a copy of what is in the albums: links to the photos, not the photos themselves. It can always be made again.
- `videos` has the videos of the trips that play, up to Full HD and as they were filmed. It can always be made again too.
- `settings.json` has the tempo, the trips that do not play, and the language of dates and of names on the map. That language can only be set here, such as `"locale": "en-GB"`. Without it, that is Dutch.

## How it fits together

| Part                                         | What it does                                                       |
| -------------------------------------------- | ------------------------------------------------------------------ |
| [`app/src/lib/sources`](app/src/lib/sources) | Reads Google Photos, My Maps and Timeline, and finds the roads     |
| [`app/src/lib/trip`](app/src/lib/trip)       | What a trip is, how it is made out of the sources, and corrected   |
| [`app/src/lib/story`](app/src/lib/story)     | Tells a trip in scenes: what to show, in which order, how long     |
| [`app/src/lib/player`](app/src/lib/player)   | Plays the scenes, and knows nothing about where they came from     |
| [`app/src/lib/manage`](app/src/lib/manage)   | The building blocks of the pages where you add and correct trips   |
| [`app/src/lib/server`](app/src/lib/server)   | Keeps the trips, the settings, the albums and the videos in `data` |

## With thanks to

[OpenFreeMap](https://openfreemap.org) and [OpenStreetMap](https://www.openstreetmap.org/copyright) for the map, [Mapterhorn](https://mapterhorn.com) for the relief, and [Valhalla](https://valhalla.openstreetmap.de) at FOSSGIS for the roads. All of them are free, so be gentle with them.
