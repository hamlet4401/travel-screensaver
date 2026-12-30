---
name: Travel screensaver
description: A drawn tourist map in the light of the hour, with the brown signs along the road.
colors:
  sign: 'oklch(0.36 0.06 50)'
  letter: 'oklch(0.97 0.01 90)'
  route: 'oklch(0.63 0.22 33)'
typography:
  title:
    fontFamily: 'National Park Variable, sans-serif'
    fontSize: '6rem'
    fontWeight: 600
  day:
    fontFamily: 'National Park Variable, sans-serif'
    fontSize: '2.25rem'
    fontWeight: 600
  place:
    fontFamily: 'National Park Variable, sans-serif'
    fontSize: '1.875rem'
    fontWeight: 600
  detail:
    fontFamily: 'National Park Variable, sans-serif'
    fontSize: '1.25rem'
    fontWeight: 600
---

# Design

## Overview

You look at a tourist map that comes to life. The way you went is drawn on it, brown signs tell where you are, and your photos open on the spot where you took them.

The photos are what it is about. The map tells how you got there, and gives you time between them. So everything is calm: one thing moves at a time, slowly, and nothing asks for attention.

This is about the player on the TV. The [pages in Home Assistant](#the-pages-in-home-assistant) come last.

## Colors

- **Sign** and **letter**: the brown and the cream of the signs, and nothing else.
- **Route**: the red thread of the trip. Red is only for where you were and where you are. The ways of before are the same red, only thinner and a little see-through.
- **The map**: every colour has a value for the night, for dusk and for the day, all of them in `COLORS` in [`style.ts`](app/src/lib/player/style.ts). One number, the height of the sun at that time and place, tells how they mix. Names change in steps, because halfway they would be as light as their edge. Roads stay dull, so that the red stands out by night too.
- **The earth from space**: the city lights of NASA, with the real line between night and day over them. Closer by, its image of the earth by day takes over when it is light.

## Typography

National Park, made after the carved signs in American parks. It is the only typeface, on the signs and on the map, and it has the letters of most European languages, the Maltese ħ and ġ included.

Everything is sized in rem, and a rem is 2.2% of the shortest side of the screen. So a TV that calls itself 960 pixels wide shows the same as a large monitor, and both can be read from the couch. A long title, or a day with many places, gets smaller letters so that it still fits.

## Layout

- Signs stand on the left, on at most half of the screen, and 5% away from the edges, which some TVs cut off. The map keeps that side free.
- A landscape photo fills the screen. Two portrait photos stand side by side, and one alone stands next to the map.
- Photos have no frame and no margin. Only two side by side have a thin line between them, in the cream of the letters.

## Elevation & Depth

No shadows, no blur and no glass. Depth comes from the relief, the buildings and the sun.

## Shapes

- A plate with round corners and a thin line just inside its edge. It has a point when it shows the way. It is drawn as an SVG, because CSS cannot follow such a shape with an even line.
- A circle for everything that has a spot on the map: places, the traveller, and the window in which a photo opens.

## Components

- **Camera**: takes 4 seconds to get to a new scene. Then it goes along with the traveller, from such a height that the map moves one screen in 45 seconds. A long way is seen from high up, a walk from close by.
- **Photo**: opens like a round window from the spot where it was taken, and closes there again. From one photo to the next it fades. While you look, it slowly passes by, so that you also see what falls off the screen.
- **Signs**: new ones only come when those before them are gone, so that two never show at once.
- **Caption**: where you are and what time it is there. On a ride it points to where you go, with the kilometres that are left. Next to the map it stays. Over a photo it leaves after 8 seconds, to give you the whole photo and to spare OLED screens.
- **Traveller**: an icon for how you travel. Only the plane turns with its course, because it is drawn from above.
- **Dot**: a place you go to that day, or the spot where photos were taken.
- **Names on the map**: none from space, then the countries, then the cities, and never of streets. They stand next to a dot, not over it.

## Do's and Don'ts

- Do look at every change by night, at dusk and by day, on 1920×1080, on 960×540 and on a very wide screen.
- Do give a new colour on the map its three values, so that it follows the light.
- Do keep the photos still for people who ask their system for less motion.
- Don't put words in the player. Dates, times and distances come from `Intl`, the rest from the trip.
- Don't leave anything on the same spot for hours.

## The pages in Home Assistant

Where you add and correct the trips is a tool, not a show. So these pages are plain, have letters of the normal size, and are light or dark like the device you are on.

- **The same family**: the typeface, the brown and the cream of the signs. Brown is only for what you came to do, once per form, and for what is chosen. The other colours are in [`layout.css`](app/src/routes/layout.css), each with a value for light and for dark.
- **For a thumb too**: everything you can press is at least 44 pixels high, and everything fits on a phone.
- **In its place**: a correction opens in the list where it belongs, not in a window over it. What goes wrong stands in the form where it happened, with what you can do about it.
- **Words**: in Dutch, short, and a button says what it does.
