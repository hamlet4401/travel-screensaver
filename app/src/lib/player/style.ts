/** The look of the map: a scale model of pale concrete, by day and in the evening. */
import extended from '@fontsource-variable/albert-sans/files/albert-sans-latin-ext-wght-normal.woff2';
import basic from '@fontsource-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2';
import type {
	ExpressionSpecification,
	FilterSpecification,
	LineLayerSpecification,
	StyleSpecification
} from 'maplibre-gl';

/** The first layer of the houses and the first one with names, so that a route can go under them. */
export const HOUSES = 'house-shadows';
export const NAMES = 'water-names';

/** The colours of a way with the edge around it: earlier ones, and the one you are on, behind you and ahead. */
export const EARLIER = { line: byLight('#8b98dd', '#4a5fb8'), edge: byLight('#ffffff', '#1b2329') };
export const BEHIND = { line: byLight('#2138c8', '#5f7cff'), edge: byLight('#ffffff', '#1b2329') };
export const AHEAD = { line: byLight('#ffffff', '#c3c9cd'), edge: byLight('#a09d97', '#2b343a') };

/**
 * Where the light comes from, so that everything has a light and a dark side: how far away, and then in
 * degrees how far around from the top of the screen and how far down from right above.
 */
export const LIGHT: [number, number, number] = [1.5, 300, 40];

export const FONT = 'Albert Sans';

const EXTENDED_LETTERS = ['U+100-24F', 'U+1E00-1EFF'];
const NAME_SIZE = 30;
/** From here on there are names. Further away the whole earth is on the screen. */
const NAMED = 3;

/** How long the map takes to go from day to evening, in milliseconds. */
export const DUSK = 2000;

const COLORS = {
	land: byLight('#e6e3dd', '#4e555b'),
	town: byLight('#dbd7d0', '#596066'),
	green: byLight('#cfd3c4', '#4a5650'),
	water: byLight('#9db0b9', '#2a3c48'),
	coast: byLight('#6e838e', '#a9b8bf'),
	border: byLight('#8a857d', '#b5b1a9'),
	road: byLight('#ffffff', '#8f9497'),
	roadEdge: byLight('#c6c1b8', '#3e454a'),
	house: byLight('#fbfaf6', '#bcc3c8'),
	shadow: byLight('#4a453d', '#0c1115'),
	slope: byLight('#6f6a62', '#1b2126'),
	sunnySlope: byLight('#ffffff', '#aeb4b6'),
	name: byLight('#26292b', '#f6f3ec'),
	nameEdge: byLight('#f6f4ef', '#2f363b'),
	waterName: byLight('#4f6672', '#a5b7c2')
};

const NAME_PAINT = {
	'text-color': COLORS.name,
	'text-halo-color': COLORS.nameEdge,
	'text-halo-width': 3,
	'text-halo-blur': 1
};

/** How wide a road is next to a motorway. */
const ROAD_SIZE: ExpressionSpecification = [
	'match',
	['get', 'class'],
	['motorway', 'trunk'],
	1,
	'primary',
	0.9,
	['secondary', 'tertiary'],
	0.72,
	'minor',
	0.5,
	0.22
];

/** Follows one value while it is on the screen: whether it is `evening`. */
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
		state: { evening: { default: false } },
		transition: { duration: DUSK },
		// A globe from far away. From closer by you do not see that it is one, and a flat map is drawn sooner.
		projection: {
			type: ['interpolate', ['linear'], ['zoom'], 5, 'vertical-perspective', 7, 'mercator']
		},
		'font-faces': {
			[FONT]: [{ url: extended, 'unicode-range': EXTENDED_LETTERS }, { url: basic }]
		},
		light: { anchor: 'viewport', position: LIGHT, intensity: 0.22 },
		sky: {
			'sky-color': COLORS.water,
			'horizon-color': COLORS.land,
			'fog-color': COLORS.land,
			'fog-ground-blend': 0.75,
			'horizon-fog-blend': 0.6,
			'sky-horizon-blend': 0.7,
			'atmosphere-blend': 0
		},
		sources: {
			map: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
			relief: {
				type: 'raster-dem',
				url: 'https://tiles.mapterhorn.com/tilejson.json',
				// Up to here it covers the whole world.
				maxzoom: 12
			}
		},
		layers: [
			{ id: 'land', type: 'background', paint: { 'background-color': COLORS.land } },
			{
				id: 'green',
				type: 'fill',
				source: 'map',
				'source-layer': 'landcover',
				filter: ['match', ['get', 'class'], ['wood', 'grass', 'farmland'], true, false],
				paint: {
					'fill-color': COLORS.green,
					'fill-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.25, 12, 0.7]
				}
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
				paint: {
					'hillshade-exaggeration': [
						'interpolate',
						['linear'],
						['zoom'],
						4,
						0.55,
						9,
						0.5,
						13,
						0.35
					],
					'hillshade-shadow-color': COLORS.slope,
					'hillshade-accent-color': COLORS.slope,
					'hillshade-highlight-color': COLORS.sunnySlope,
					'hillshade-illumination-direction': 315
				}
			},
			{
				id: 'water',
				type: 'fill',
				source: 'map',
				'source-layer': 'water',
				filter: [
					'all',
					['!=', ['get', 'brunnel'], 'tunnel'],
					['!=', ['get', 'class'], 'swimming_pool']
				],
				paint: { 'fill-color': COLORS.water }
			},
			{
				id: 'coast',
				type: 'line',
				source: 'map',
				'source-layer': 'water',
				filter: ['==', ['get', 'class'], 'ocean'],
				paint: {
					'line-color': COLORS.coast,
					'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1.2, 12, 3],
					'line-opacity': ['interpolate', ['linear'], ['zoom'], 2, 0, 3, 0.8]
				}
			},
			{
				id: 'borders',
				type: 'line',
				source: 'map',
				'source-layer': 'boundary',
				filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
				paint: { 'line-color': COLORS.border, 'line-width': 1.6, 'line-opacity': 0.7 }
			},
			roads('road-edges', COLORS.roadEdge, 2),
			roads('roads', COLORS.road, 0),
			{
				id: HOUSES,
				type: 'fill',
				source: 'map',
				'source-layer': 'building',
				minzoom: 14,
				paint: {
					'fill-color': COLORS.shadow,
					'fill-antialias': false,
					'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, byLight(0.2, 0.45)],
					'fill-translate': [
						'interpolate',
						['exponential', 2],
						['zoom'],
						14,
						['literal', [2, 3]],
						17,
						['literal', [13, 17]]
					],
					'fill-translate-anchor': 'viewport'
				}
			},
			{
				id: 'houses',
				type: 'fill-extrusion',
				source: 'map',
				'source-layer': 'building',
				minzoom: 14,
				filter: ['!', ['has', 'hide_3d']],
				paint: {
					'fill-extrusion-color': COLORS.house,
					'fill-extrusion-height': growing(['get', 'render_height']),
					'fill-extrusion-base': growing(['get', 'render_min_height'])
				}
			},
			{
				id: NAMES,
				type: 'symbol',
				source: 'map',
				'source-layer': 'water_name',
				minzoom: NAMED,
				filter: ['match', ['get', 'class'], ['ocean', 'sea', 'bay', 'strait'], true, false],
				layout: {
					'text-field': name,
					'text-font': [FONT],
					'text-size': 0.9 * NAME_SIZE,
					'text-letter-spacing': 0.08,
					'text-max-width': 7
				},
				paint: { 'text-color': COLORS.waterName }
			},
			{
				id: 'countries',
				type: 'symbol',
				source: 'map',
				'source-layer': 'place',
				minzoom: NAMED,
				maxzoom: 7,
				filter: ['==', ['get', 'class'], 'country'],
				layout: {
					'text-field': name,
					'text-font': [FONT],
					'text-size': 1.15 * NAME_SIZE,
					'text-max-width': 7,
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
				// The bigger a place, the sooner you see its name.
				filter: [
					'>=',
					['zoom'],
					[
						'match',
						['get', 'class'],
						'city',
						6,
						'town',
						10,
						'village',
						12,
						['suburb', 'quarter'],
						13,
						Infinity
					]
				],
				layout: {
					'text-field': name,
					'text-font': [FONT],
					'text-size': [
						'match',
						['get', 'class'],
						'city',
						1.2 * NAME_SIZE,
						'town',
						1.05 * NAME_SIZE,
						0.95 * NAME_SIZE
					],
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

function byLight<Value extends string | number>(
	day: Value,
	evening: Value
): ExpressionSpecification {
	return ['case', ['global-state', 'evening'], evening, day];
}

/** All roads you can see from above, with an edge of so many pixels on both sides. */
function roads(id: string, color: ExpressionSpecification, edge: number): LineLayerSpecification {
	const filter: FilterSpecification = [
		'all',
		['!=', ['get', 'brunnel'], 'tunnel'],
		[
			'match',
			['get', 'class'],
			['rail', 'transit', 'ferry', 'service', 'track', 'aerialway'],
			false,
			true
		]
	];

	return {
		id,
		type: 'line',
		source: 'map',
		'source-layer': 'transportation',
		minzoom: 8,
		filter,
		layout: { 'line-cap': 'round', 'line-join': 'round' },
		paint: {
			'line-color': color,
			'line-opacity': ['interpolate', ['linear'], ['zoom'], 8, 0, 10, 1],
			'line-width': [
				'interpolate',
				['exponential', 1.6],
				['zoom'],
				8,
				['*', 0.7, ROAD_SIZE],
				12,
				['+', edge, ['*', 4, ROAD_SIZE]],
				17,
				['+', 2 * edge, ['*', 34, ROAD_SIZE]]
			]
		}
	};
}

/** Houses come out of the ground as you get closer. High ones are lower than they are, so that they hide less. */
function growing(height: ExpressionSpecification): ExpressionSpecification {
	return [
		'interpolate',
		['linear'],
		['zoom'],
		14,
		0,
		15,
		['interpolate', ['linear'], height, 0, 0, 20, 20, 60, 38, 150, 60]
	];
}
