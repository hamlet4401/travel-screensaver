# Travel screensaver

With **Show in sidebar** turned on, the app is in the sidebar as **Onze reizen**. Its pages are in Dutch.

## Add a trip

You need three things from Google:

- an album in Google Photos, shared by link;
- a map in Google My Maps with the places, shared with everyone who has the link;
- the Timeline of the Android phone that was with you, exported under Settings > Location > Location services > Timeline > Export Timeline data. One export has all your trips, and only the days of this one leave the device you are on.

Paste the link of the album, and the app asks for the rest. Making a trip takes a minute or longer.

Then go through it once with **Verbeter**: add the places that the Timeline missed, correct a name or a way of travelling, and leave out where you never were.

New photos in the album come along by themselves. The app looks for them when the trip starts, at most once a day, and shows them the next time.

## Play it on a screen

Open `http://<address of Home Assistant>:8099` on the screen, in its browser or in an app that shows a web page as the screensaver. The trips with a tick at **Speelt af op het scherm** play there one after the other, and each screen goes on where it was.

Everyone on your home network can open that address and see the trips. Changing them is only possible in Home Assistant. If you take the port away under **Configuration**, the trips only play in Home Assistant itself, with **Bekijk**.

## What is kept

The trips and the settings are in the app, and so in the backups of Home Assistant. The photos and videos stay at Google: the screen loads them from there, just like the map, so it needs the internet.

## Good to know

- Google has no official way to read a shared album. If it changes something there, new photos and new trips may have to wait for an update of this app.
- The Timeline of an iPhone cannot be read.
- A layer of the map in which every place has a photo and no text stays out, because that is how My Maps imports photos.
- Places that came onto the map from a list of addresses stay out, because Google gives them without a position.
- A screen shows a correction the next time the trip starts.
- A ride that you change to a plane loses its recorded route. If you change it back, it follows the roads between the two stops.
- A flight over the date line is not drawn right.
