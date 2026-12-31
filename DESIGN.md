---
name: Travel screensaver
description: A scale model of the world in pale concrete, with the way you went in cobalt blue.
colors:
  page: 'light-dark(#f6f4ef, #181e23)'
  panel: 'light-dark(#ebe8e1, #242b31)'
  ink: 'light-dark(#22262a, #f6f3ec)'
  quiet: 'light-dark(#5a5f62, #b9bec1)'
  line: 'light-dark(#d1cdc4, #414a51)'
  accent: 'light-dark(#2138c8, #5f7cff)'
  alarm: 'light-dark(#a8231c, #ff9d92)'
typography:
  title:
    fontFamily: 'Albert Sans Variable, sans-serif'
    fontSize: '6rem'
    fontWeight: 600
    lineHeight: 1
    letterSpacing: '-0.025em'
  detail:
    fontFamily: 'Albert Sans Variable, sans-serif'
    fontSize: '2.25rem'
    fontWeight: 400
---

# Design

## Overview

You look at a scale model of the world, in pale concrete, that comes to life. A small white plane, bus or car goes the way you went and leaves a cobalt line behind it, and your photos open on the spot where you took them.

The photos are what it is about. The map tells how you got there, and gives you time between them. So it stays calm: one thing moves at a time, and nothing asks for attention.

It belongs in a modern home, on a large screen. A few plain shapes in good light do more there than decoration, and one strong colour is enough.

This is about the player on the screen. The [pages in Home Assistant](#the-pages-in-home-assistant) come last.

## Colors

- **Day and evening**: every colour has one value for the day and one for the evening. It is evening when the sun is under the horizon there at that time, and going from one to the other takes 2 seconds.
- **Ink** and **quiet**: the title, and what stands below it. **Page** is the glow behind them.
- **Accent**: the blue is only for where you were and where you are. That is the way behind you, the places, and a mark on what you travel with. The way ahead of you is white, and ways of before are a paler blue and thinner.
- **The map**: greys, with a little green for woods and fields and a little blue for water, all of them in `COLORS` in [`style.ts`](app/src/lib/player/style.ts). The evening is not black: the houses are lighter than the ground, so that you still see the town.

## Typography

Albert Sans, a plain and modern typeface. It is the only one, in the words and on the map, and it has the letters of most European languages, the Maltese ħ and ġ included.

Everything is made for a stage with a shorter side of 1080 pixels, which is then fitted to the screen as a whole. So a TV that calls itself 960 pixels wide shows the same as a large monitor, and both can be read from the couch. A title only gets smaller letters where it has little room, such as next to a photo on an upright screen.

## Layout

- Words stand at the lower left, and what you have to look at on the map stays clear of them.
- A landscape photo fills the screen. Two portrait photos stand side by side, and one alone stands on the right half, next to the map.
- Photos have no frame and no margin. Only two side by side have a thin line between them, in the colour of the page.

## Elevation & Depth

The light comes from the upper left, and every shadow falls to the lower right: of the hills, of the houses and of what you travel with. The higher the plane, the further away its shadow. That makes it a model instead of a drawing.

Words have no card and no edge around them, only a soft glow that fades out into the map.

## Shapes

- A circle for everything that has a spot on the map: a place, and the window in which a photo opens.
- Lines have round ends and an edge that keeps them apart from the ground. They shine through the houses in front of them.

## Components

- **Camera**: flies to a new scene, longer when it is further away. Then it goes along with the traveller. The faster that one goes, the higher it calmly rises, so that the ground never races by. The map never turns: north is always at the top, so that you know where you are.
- **Traveller**: a white model of what you travel with, no larger than it takes to recognise it from the couch. Its edges are round, and in the evening its windows and lamps light up. On foot it is one person in a cobalt coat who walks, and who stands still and looks at you while time passes in one place. The real sizes do not count, and all of them are in [`models`](app/src/lib/player/models/index.ts).
- **Speed**: one for each way of travelling, the same on every trip, all of them in `SPEEDS` in [`story.ts`](app/src/lib/story/story.ts). A minute for real is a second on the screen, and only a way that would take too long goes faster. Everything starts and stops softly.
- **Photo**: opens like a round window from the spot where it was taken, and closes there again. From one photo to the next it fades. While you look, it slowly passes by, so that you also see what falls off the screen. On a screen in Full HD it has more pixels than its place, so that it stays sharp while it moves, and in 4K it has as many.
- **Video**: as it was filmed, up to Full HD and without sound. It comes softly over its own first image, and passes by like a photo.
- **Label**: a title and a line below it. New words only come when those before them are gone, so that two never show at once.
- **Caption**: the label that tells where you are, or where a ride goes, with the day and the time there. Next to the map it stays. Over a photo it leaves after 5 seconds, to give you the whole photo and to spare OLED screens.
- **Dot**: a place you go to that day, or the spot where photos were taken.
- **Names on the map**: none from space, then the countries, then the cities, and never of streets. They stand next to a dot, not over it.

## Do's and Don'ts

- Do look at every change by day and in the evening, on 1920×1080, on 960×540, on a very wide screen and on an upright one.
- Do give a new colour on the map both its values, so that it follows the light.
- Do keep the photos still for people who ask their system for less motion.
- Don't put more than one person on the map, because not every trip is made by the same two. And no face or other small details: from the couch they only look untidy.
- Don't put more words in the player than it needs. Dates and times come from `Intl`, and names from the trip.
- Don't leave anything on the same spot for hours.

## The pages in Home Assistant

Where you add and correct the trips is a tool, not a show. So these pages are plain, have letters of the normal size, and are light or dark like the device you are on.

- **The same family**: the typeface and the colours of the player, all of them in [`layout.css`](app/src/routes/layout.css). What you came to do, once per form, and what is chosen are in ink. Blue is only for a tick and for progress.
- **For a thumb too**: everything you can press is at least 44 pixels high, and everything fits on a phone.
- **In its place**: a correction opens in the list where it belongs, not in a window over it. What goes wrong stands in the form where it happened, with what you can do about it.
- **Words**: in Dutch, short, and a button says what it does.
