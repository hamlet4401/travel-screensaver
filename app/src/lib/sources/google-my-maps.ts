/** Reads the pins of a Google My Maps map that is shared by link. */
import { error } from '@sveltejs/kit';
import { distance } from '@turf/turf';
import { XMLParser } from 'fast-xml-parser';
import { z } from 'zod';
import type { Place, Position } from '#lib/trip/trip.ts';
import { request } from './request.ts';

const WEBSITE = 'Google My Maps';

/** In kilometres. The same name further away is another one, as with a chain. */
const SAME_PIN = 0.005;
const SAME_NAME = 1;

/** Nothing but pictures, which is how My Maps describes each photo it imports. */
const ONLY_PHOTOS = /^(<[^>]*>\s*)+$/;

/** A pin is on the route when its layer also has a line, as Google draws for directions. */
export type Pin = Place & { onRoute: boolean };

const Placemark = z.object({
	name: z.string(),
	description: z.string().optional(),
	Point: z.object({ coordinates: z.string() }).optional(),
	LineString: z.unknown().optional()
});

const Kml = z.object({
	kml: z.object({
		Document: z.object({
			Folder: z.array(z.object({ Placemark: z.array(Placemark).default([]) })).default([])
		})
	})
});

export async function readMap(link: string) {
	const id = new URL(link).searchParams.get('mid');
	const response = await request(WEBSITE, `https://www.google.com/maps/d/kml?forcekml=1&mid=${id}`);
	const isMap = response.headers.get('Content-Type')?.includes('xml');
	if (!isMap) {
		error(400, `${WEBSITE} toont deze kaart niet. Klopt de link en mag iedereen haar bekijken?`);
	}

	return toPins(await response.text());
}

export function toPins(kml: string) {
	const parser = new XMLParser({
		parseTagValue: false,
		isArray: (name) => name === 'Folder' || name === 'Placemark'
	});
	const layers = Kml.parse(parser.parse(kml)).kml.Document.Folder;

	const pins: Pin[] = [];
	for (const { Placemark: placemarks } of layers) {
		const isImport = placemarks.every(({ description = '' }) => ONLY_PHOTOS.test(description));
		if (isImport) continue;

		const onRoute = placemarks.some(({ LineString }) => LineString);
		for (const { name, Point } of placemarks) {
			if (!Point) continue;

			const pin = { name: shortName(name), position: toPosition(Point.coordinates), onRoute };
			const known = pins.find((other) => isSamePlace(other, pin));
			if (known) known.onRoute ||= onRoute;
			else pins.push(pin);
		}
	}

	const taken = new Set<string>();
	return pins.map((pin) => ({ ...pin, name: uniqueName(pin.name, taken) }));
}

function isSamePlace(one: Pin, other: Pin) {
	const reach = one.name === other.name ? SAME_NAME : SAME_PIN;
	return distance(one.position, other.position) < reach;
}

/** A place is known by its name, so `Old Town` in the next city becomes `Old Town 2`. */
function uniqueName(name: string, taken: Set<string>) {
	let unique = name;
	for (let number = 2; taken.has(unique); number++) unique = `${name} ${number}`;
	taken.add(unique);
	return unique;
}

/** `8FVC+2V Harbour, Atlantis` is an address with a plus code, `Harbour` is the name. */
function shortName(name: string) {
	return name.split(',')[0].replace(/^[0-9A-Z]{4,8}\+[0-9A-Z]{2,3} /, '');
}

function toPosition(coordinates: string): Position {
	const [longitude, latitude] = coordinates.split(',').map(Number);
	return [longitude, latitude];
}
