/** The look of the map: a drawn tourist map, in the light of the hour. */
import extended from '@fontsource-variable/national-park/files/national-park-latin-ext-wght-normal.woff2';
import basic from '@fontsource-variable/national-park/files/national-park-latin-wght-normal.woff2';
import type { ExpressionSpecification, SourceSpecification, StyleSpecification } from 'maplibre-gl';

/** The first layer with names, so that the route can go right under them. */
export const NAMES = 'water-names';

/** The colour of the way you go, and of the ways before it. */
export const ROUTE = 'oklch(0.63 0.22 33)';
export const PAST = 'oklch(0.63 0.22 33 / 0.8)';

export const FONT = 'National Park';
const EXTENDED_LETTERS = ['U+100-24F', 'U+1E00-1EFF'];

const NASA = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best';

const COLORS = {
	land: byLight('oklch(0.3 0.02 260)', 'oklch(0.52 0.05 60)', 'oklch(0.91 0.03 85)'),
	town: byLight('oklch(0.34 0.025 265)', 'oklch(0.56 0.055 55)', 'oklch(0.87 0.035 80)'),
	green: byLight('oklch(0.31 0.03 200)', 'oklch(0.48 0.06 90)', 'oklch(0.83 0.07 125)'),
	water: byLight('oklch(0.16 0.03 255)', 'oklch(0.38 0.07 260)', 'oklch(0.55 0.1 235)'),
	building: byLight('oklch(0.4 0.03 265)', 'oklch(0.62 0.07 55)', 'oklch(0.93 0.03 85)'),
	road: byLight('oklch(0.55 0.1 70)', 'oklch(0.78 0.1 75)', 'oklch(0.99 0.01 90)'),
	border: byLight('oklch(0.6 0.05 260)', 'oklch(0.8 0.04 60)', 'oklch(0.55 0.04 60)'),
	shade: byLight('oklch(0.1 0.03 265)', 'oklch(0.3 0.06 40)', 'oklch(0.55 0.07 60)'),
	shine: byLight('oklch(0.4 0.03 260)', 'oklch(0.8 0.1 65)', 'oklch(0.99 0.02 95)'),
	name: inSteps('oklch(0.92 0.02 85)', 'oklch(0.98 0.02 85)', 'oklch(0.3 0.04 50)'),
	nameEdge: inSteps('oklch(0.16 0.03 260)', 'oklch(0.36 0.05 50)', 'oklch(0.97 0.02 85)'),
	waterName: byLight('oklch(0.62 0.06 240)', 'oklch(0.8 0.05 240)', 'oklch(0.95 0.03 230)')
};

const NAME_PAINT = {
	'text-color': COLORS.name,
	'text-halo-color': COLORS.nameEdge,
	'text-halo-width': em(0.1)
};

/**
 * Follows three values while it is on the screen: `daylight` from 0 to 1, the direction of the
 * `sun`, and `em`, the size of the letters.
 */
export function createStyle(locale: string): StyleSpecification {
	const language = new Intl.Locale(locale).language;
	const name: ExpressionSpecification = [
		'coalesce',
		['get', `name:${language}`],
		['get', 'name:en'],
		['get', 'name:latin'],
		['get', 'name']
	];

	return {
		version: 8,
		state: {
			daylight: { default: 0 },
			sun: { default: [1, 0, 0] },
			em: { default: 16 }
		},
		projection: { type: 'globe' },
		'font-faces': {
			[FONT]: [{ url: extended, 'unicode-range': EXTENDED_LETTERS }, { url: basic }]
		},
		// The real sun on the globe. Buildings only get light from one side, so that they have a shape.
		light: {
			anchor: ['step', ['zoom'], 'map', 10, 'viewport'],
			position: [
				'step',
				['zoom'],
				['array', 'number', 3, ['global-state', 'sun']],
				10,
				['literal', [1.15, 210, 30]]
			],
			color: byLight('oklch(0.7 0.08 260)', 'oklch(0.85 0.12 60)', 'oklch(1 0 0)'),
			intensity: 0.35
		},
		sky: {
			'sky-color': byLight('oklch(0.15 0.03 260)', 'oklch(0.55 0.08 270)', 'oklch(0.75 0.09 235)'),
			'horizon-color': byLight('oklch(0.3 0.05 260)', 'oklch(0.8 0.12 60)', 'oklch(0.95 0.03 230)'),
			'fog-color': byLight('oklch(0.25 0.04 260)', 'oklch(0.75 0.1 60)', 'oklch(0.93 0.03 230)'),
			'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 5, 1, 8, 0]
		},
		sources: {
			map: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
			relief: {
				type: 'raster-dem',
				url: 'https://tiles.mapterhorn.com/tilejson.json',
				// Up to here it covers the whole world.
				maxzoom: 12
			},
			night: satellite('VIIRS_CityLights_2012'),
			day: satellite('BlueMarble_ShadedRelief_Bathymetry')
		},
		layers: [
			{ id: 'land', type: 'background', paint: { 'background-color': COLORS.land } },
			{
				id: 'green',
				type: 'fill',
				source: 'map',
				'source-layer': 'landcover',
				filter: ['match', ['get', 'class'], ['wood', 'grass', 'farmland'], true, false],
				paint: { 'fill-color': COLORS.green, 'fill-opacity': 0.6 }
			},
			{
				id: 'towns',
				type: 'fill',
				source: 'map',
				'source-layer': 'landuse',
				filter: ['==', ['get', 'class'], 'residential'],
				paint: { 'fill-color': COLORS.town }
			},
			{
				id: 'relief',
				type: 'hillshade',
				source: 'relief',
				minzoom: 7,
				paint: {
					'hillshade-exaggeration': 0.35,
					'hillshade-shadow-color': COLORS.shade,
					'hillshade-accent-color': COLORS.shade,
					'hillshade-highlight-color': COLORS.shine
				}
			},
			{
				id: 'water',
				type: 'fill',
				source: 'map',
				'source-layer': 'water',
				filter: ['!=', ['get', 'brunnel'], 'tunnel'],
				paint: { 'fill-color': COLORS.water }
			},
			{
				id: 'night',
				type: 'raster',
				source: 'night',
				maxzoom: 9,
				paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 6.5, 1, 9, 0] }
			},
			{
				id: 'day',
				type: 'raster',
				source: 'day',
				maxzoom: 9,
				paint: {
					// From space you see day and night at once, there the sun itself makes the difference.
					'raster-opacity': [
						'interpolate',
						['linear'],
						['zoom'],
						3,
						0,
						4,
						['global-state', 'daylight'],
						6.5,
						['global-state', 'daylight'],
						9,
						0
					]
				}
			},
			{
				id: 'roads',
				type: 'line',
				source: 'map',
				'source-layer': 'transportation',
				minzoom: 8,
				filter: [
					'all',
					['!=', ['get', 'brunnel'], 'tunnel'],
					[
						'match',
						['get', 'class'],
						['rail', 'transit', 'ferry', 'service', 'track', 'aerialway'],
						false,
						true
					]
				],
				layout: { 'line-cap': 'round', 'line-join': 'round' },
				paint: {
					'line-color': COLORS.road,
					'line-opacity': ['interpolate', ['linear'], ['zoom'], 8, 0, 10, 0.8],
					'line-width': [
						'interpolate',
						['exponential', 1.6],
						['zoom'],
						8,
						roadWidth(0.06),
						17,
						roadWidth(1.1)
					]
				}
			},
			{
				id: 'borders',
				type: 'line',
				source: 'map',
				'source-layer': 'boundary',
				filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
				paint: {
					'line-color': COLORS.border,
					'line-width': em(0.05),
					'line-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0, 5, 0.6]
				}
			},
			{
				id: 'buildings',
				type: 'fill-extrusion',
				source: 'map',
				'source-layer': 'building',
				minzoom: 14,
				filter: ['!', ['has', 'hide_3d']],
				paint: {
					'fill-extrusion-color': COLORS.building,
					'fill-extrusion-height': [
						'interpolate',
						['linear'],
						['zoom'],
						14,
						0,
						15.5,
						['get', 'render_height']
					],
					'fill-extrusion-base': ['get', 'render_min_height'],
					'fill-extrusion-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, 0.9]
				}
			},
			{
				id: NAMES,
				type: 'symbol',
				source: 'map',
				'source-layer': 'water_name',
				minzoom: 5,
				layout: {
					'text-field': name,
					'text-font': [FONT],
					'text-size': em(0.8),
					'text-letter-spacing': 0.15,
					'text-max-width': 6
				},
				paint: {
					'text-color': COLORS.waterName,
					'text-halo-color': COLORS.water,
					'text-halo-width': em(0.1)
				}
			},
			{
				id: 'countries',
				type: 'symbol',
				source: 'map',
				'source-layer': 'place',
				minzoom: 5,
				maxzoom: 8,
				filter: ['==', ['get', 'class'], 'country'],
				layout: {
					'text-field': name,
					'text-font': [FONT],
					'text-size': em(1.2),
					'text-letter-spacing': 0.1,
					'text-max-width': 6,
					'symbol-sort-key': ['get', 'rank']
				},
				paint: NAME_PAINT
			},
			{
				id: 'places',
				type: 'symbol',
				source: 'map',
				'source-layer': 'place',
				minzoom: 6,
				filter: ['match', ['get', 'class'], ['city', 'town', 'village'], true, false],
				layout: {
					'text-field': name,
					'text-font': [FONT],
					'text-size': ['interpolate', ['linear'], ['zoom'], 6, nameSize(0.7), 14, nameSize(1.1)],
					'text-max-width': 8,
					// In the middle of the place, or next to a dot that is there.
					'text-variable-anchor': ['center', 'left', 'right', 'top', 'bottom'],
					'text-radial-offset': 0.7,
					'symbol-sort-key': ['get', 'rank']
				},
				paint: NAME_PAINT
			}
		]
	};
}

/** From night over dusk to day. */
function byLight(night: string, dusk: string, day: string): ExpressionSpecification {
	return ['interpolate', ['linear'], ['global-state', 'daylight'], 0, night, 0.5, dusk, 1, day];
}

/** The same for names, which halfway would be as light as their edge. */
function inSteps(night: string, dusk: string, day: string): ExpressionSpecification {
	return ['step', ['global-state', 'daylight'], night, 0.25, dusk, 0.75, day];
}

function satellite(image: string): SourceSpecification {
	return {
		type: 'raster',
		tiles: [`${NASA}/${image}/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg`],
		tileSize: 256,
		maxzoom: 8,
		attribution: 'NASA'
	};
}

/** A size that grows with the letters on the screen. */
export function em(size: number): ExpressionSpecification {
	return ['*', size, ['global-state', 'em']];
}

function roadWidth(size: number): ExpressionSpecification {
	return [
		'*',
		em(size),
		[
			'match',
			['get', 'class'],
			['motorway', 'trunk'],
			1,
			'primary',
			0.8,
			['secondary', 'tertiary'],
			0.6,
			'minor',
			0.35,
			0.15
		]
	];
}

function nameSize(size: number): ExpressionSpecification {
	return ['*', em(size), ['match', ['get', 'class'], 'city', 1.2, 'town', 1, 0.8]];
}
