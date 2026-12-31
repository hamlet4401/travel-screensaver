# Travel screensaver

With **Show in sidebar** turned on, the app is in the sidebar as **Onze reizen**. Its pages are in Dutch.

## Add a trip

You need an album and a map. A Timeline makes the trip a lot better.

1. **The album.** Open it in Google Photos and choose **Share**. Turn on **Share photo locations** at **Options**, and then choose **Create link**.
2. **The map.** Make one on a computer in [Google My Maps](https://www.google.com/maps/d/), with a pin for every place you went to. Choose **Share** and let everyone with the link view it.
3. **The Timeline**, if an Android phone was with you. On that phone, go to **Settings > Location > Location services > Timeline > Export Timeline data**. One export has all your trips, and only the days of this one leave the device you are on.

Paste the link of the album at **Voeg een reis toe**, and the app asks for the rest. Making a trip takes a minute or longer, and you do not have to wait for it: when it is ready, it is in the list.

Without a Timeline, only the photos say where you were. The app then guesses how you went from one place to the next: on foot, by car from 2 kilometres, and by plane from 500.

New photos in the album come along by themselves. The app looks for them when the trip starts, at most once a day, and shows them the next time.

### What to put on the map

- **The first and the last place, such as the airports.** The trip runs from one to the other, so the way from home and back stays out.
- **A pin where you really were.** It counts when you were within 75 metres. A bigger place, such as a village or a park, goes in a layer with directions, because the stops in there count up to a kilometre around.
- **The name you want to see.** The app takes what comes before the first comma.

The order, the days and the names of the layers do not matter. Two kinds of places stay out: a layer in which every place has a photo and no text, because that is how My Maps imports photos, and places that came from a list of addresses, because Google gives those without a position.

## Correct a trip

Go through it once with **Verbeter**:

- **A place is missing.** Point out the first and the last photo you took there. Without photos, choose it at **Nog niet in de reis** and fill in when you were there. If the list then says that you went back to the place before it, and you did not, open that one and choose **Laat weg**.
- **A flight or a ride is missing.** Add the places where it started and ended, such as the two airports. The app puts a ride in between, and you choose what you went with.
- **You were never there.** Open the place and choose **Laat weg**.
- **A name or a way of travelling is wrong.** Open it and choose another one.

A place you add has to be on your map, or in a photo that knows where it was taken. If you put it on the map later, choose **Bewaar** at **Album en kaart**, and the app reads the map again.

## Play it on a screen

Open `http://<address of Home Assistant>:8099` on the screen, in its browser or in an app that shows a web page as the screensaver. The trips with a tick at **Speelt af op het scherm** play there one after the other, and each screen goes on where it was.

- The browser has to be from the summer of 2024 or later: Chrome 123, Firefox 120 or Safari 17.5.
- It cannot keep the screen on, because this address has no https. So turn off the sleep timer of the TV.
- At **Tempo** you choose how many seconds everything stays. On the way, a second is a minute for real, and everything you travel with has its own speed: 4 km/h on foot, 30 by bus, 50 by car. Only a way that would take longer than **Onderweg** goes faster. A short video repeats until its time is up.

Everyone on your home network can open that address and see the trips. Changing them is only possible in Home Assistant. If you take the port away under **Configuration**, in the part **Network**, the trips only play in Home Assistant itself, with **Bekijk**.

## What is kept

The trips and the settings are in the app, and so in the backups of Home Assistant. The photos stay at Google: the screen loads them from there, just like the map, so it needs the internet.

The app does keep the videos up to Full HD, exactly as you filmed them, because Google only plays a smaller version. It gets them in the background once the trip plays, which takes about 1 gigabyte for 35 short ones. It stops when less than 5 gigabytes is free, removes the videos of a trip that no longer plays, and keeps all of them out of the backups. A video in 4K, one that is not there yet or one that the screen cannot play comes from Google.

## Good to know

- Google has no official way to read a shared album. If it changes something there, new photos and new trips may have to wait for an update of this app.
- The Timeline of an iPhone cannot be read.
- A screen shows a correction the next time the trip starts.
- A ride that you change to a plane loses its recorded route. If you change it back, it follows the roads between the two stops.
- A flight over the date line is not drawn right.
