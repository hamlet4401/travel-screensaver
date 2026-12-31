/**
 * What the models are built from. Everything is in metres, with x to the right, y up from the ground and
 * the nose at -z.
 */
import {
	CanvasTexture,
	CapsuleGeometry,
	Mesh,
	MeshStandardMaterial,
	SRGBColorSpace,
	Vector3,
	type BufferGeometry,
	type MeshStandardMaterialParameters
} from 'three';
import { LoftGeometry } from 'three/addons/geometries/LoftGeometry.js';

/** A colour, and the light it gives in the evening. */
export type Paint = { color: string; glow?: string };

export const WHITE: Paint = { color: '#fbfaf7' };
export const GREY: Paint = { color: '#7b868e' };
export const STEEL: Paint = { color: '#d5d6d4' };
export const RUBBER: Paint = { color: '#2b3034' };
export const GLASS: Paint = { color: '#20262b' };
/** Lighter than the glass around it. */
export const WINDOW: Paint = { color: '#4a565f', glow: '#ffd79a' };
export const LAMP: Paint = { color: '#fff6e6', glow: '#fff6e6' };
export const REAR_LAMP: Paint = { color: '#ff3b30', glow: '#ff3b30' };
/** The blue of the way, that lights up as well. */
export const ACCENT: Paint = { color: '#2138c8', glow: '#2f48d8' };

export const SIDES = [-1, 1];

/** Where a slice of a body is, how thick it is there, and from where to where it goes. */
export type Slice = [at: number, thick: number, from: number, to: number];

/** What a slice is a part of: something long, something that stands up, or something from left to right. */
type Way = 'along' | 'upright' | 'across';

const PLACES: Record<Way, (side: number, up: number, at: number) => Vector3> = {
	along: (side, up, at) => new Vector3(side, up, at),
	upright: (side, up, at) => new Vector3(-side, at, up),
	across: (side, up, at) => new Vector3(at, side, up)
};

const ROUND = 48;
const STEPS = 6;

/** A smooth body around slices. They are round, or have flat sides the higher `square` is. */
export function loft(slices: Slice[], square = 2, way: Way = 'along') {
	const rings = smooth(slices).map(([at, thick, from, to]) =>
		Array.from({ length: ROUND }, (_, index) => {
			const angle = (2 * Math.PI * index) / ROUND;
			const [side, up] = [Math.cos(angle), Math.sin(angle)].map(
				(far) => Math.sign(far) * Math.abs(far) ** (2 / square)
			);

			return PLACES[way]((side * thick) / 2, (from + to + up * (to - from)) / 2, at);
		})
	);

	return new LoftGeometry(rings, { capStart: true, capEnd: true });
}

/** The other way around, for a back that is the same as the front. */
export function turned(slices: Slice[]) {
	return slices.map(([at, ...rest]): Slice => [-at, ...rest]).reverse();
}

export function mirrored(slices: Slice[]) {
	return [...turned(slices), ...slices];
}

/** Rounds off the corners between the slices, as a cubic B-spline. What is in line stays straight. */
function smooth(slices: Slice[]) {
	return Array.from({ length: (slices.length + 1) * STEPS + 1 }, (_, index) => {
		const first = Math.min(Math.floor(index / STEPS), slices.length) - 2;
		const part = index / STEPS - first - 2;
		const weights = [
			(1 - part) ** 3,
			3 * part ** 3 - 6 * part ** 2 + 4,
			-3 * part ** 3 + 3 * part ** 2 + 3 * part + 1,
			part ** 3
		];

		return slices[0].map((_, side) =>
			weights.reduce((sum, weight, next) => {
				const slice = slices[Math.min(Math.max(first + next, 0), slices.length - 1)];
				return sum + (weight * slice[side]) / 6;
			}, 0)
		);
	});
}

const materials: MeshStandardMaterial[] = [];

/** From 0 by day to 1 in the evening. */
export function lightLamps(evening: number) {
	for (const material of materials) material.emissiveIntensity = evening;
}

function mesh(geometry: BufferGeometry, look: MeshStandardMaterialParameters) {
	const material = new MeshStandardMaterial(look);
	materials.push(material);

	const mesh = new Mesh(geometry, material);
	mesh.castShadow = mesh.receiveShadow = true;
	return mesh;
}

/** Something in one colour. */
export function plain(geometry: BufferGeometry, { color, glow = 'black' }: Paint) {
	return mesh(geometry, { color, emissive: glow, roughness: 0.7 });
}

/** Something in one colour that stands up. */
export function upright(slices: Slice[], paint: Paint, square = 2) {
	return plain(loft(slices, square, 'upright'), paint);
}

type Spot = [x: number, y: number, z: number];

export function tube(start: Spot, end: Spot, radius: number, paint: Paint) {
	const [from, to] = [new Vector3(...start), new Vector3(...end)];
	const tube = plain(new CapsuleGeometry(radius, from.distanceTo(to), 6, 16), paint);
	tube.position.lerpVectors(from, to, 0.5);
	tube.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), to.sub(from).normalize());

	return tube;
}

export type Coat = Paint & { on: Path2D };

/** The longest side of what gets painted, in pixels. */
const CANVAS = 1024;

/** Something with coats of paint from the side, so that they also go around the nose and the tail. */
export function painted(geometry: BufferGeometry, coats: Coat[], base = WHITE, roughness = 0.55) {
	geometry.computeBoundingBox();
	const { min, max } = geometry.boundingBox!;
	const size = max.clone().sub(min);
	const { position, uv } = geometry.attributes;
	for (let index = 0; index < position.count; index++) {
		const [y, z] = [position.getY(index), position.getZ(index)];
		uv.setXY(index, (z - min.z) / size.z, (y - min.y) / size.y);
	}

	return mesh(geometry, {
		map: draw('color'),
		emissive: 'white',
		emissiveMap: draw('glow'),
		roughness
	});

	function draw(what: keyof Paint) {
		const scale = CANVAS / Math.max(size.z, size.y);
		const canvas = new OffscreenCanvas(Math.ceil(scale * size.z), Math.ceil(scale * size.y));
		const context = canvas.getContext('2d')!;
		context.fillStyle = base[what] ?? 'black';
		context.fillRect(0, 0, canvas.width, canvas.height);
		context.setTransform(scale, 0, 0, -scale, -scale * min.z, scale * max.y);
		for (const coat of coats) {
			context.fillStyle = coat[what] ?? 'black';
			context.fill(coat.on);
		}

		const texture = new CanvasTexture(canvas);
		texture.colorSpace = SRGBColorSpace;
		texture.anisotropy = 8;
		return texture;
	}
}

/** A box to paint, from its lower corner at the front. */
export function box(z: number, y: number, long: number, high: number, round = 0) {
	const path = new Path2D();
	path.roundRect(z, y, long, high, round);
	return path;
}

export function disc(z: number, y: number, radius: number) {
	const path = new Path2D();
	path.arc(z, y, radius, 0, 2 * Math.PI);
	return path;
}

/** Straight lines from corner to corner. */
export function shape(corners: [z: number, y: number][]) {
	const path = new Path2D();
	for (const corner of corners) path.lineTo(...corner);
	path.closePath();
	return path;
}

/** All of them as one. */
export function all(paths: Path2D[]) {
	const path = new Path2D();
	for (const one of paths) path.addPath(one);
	return path;
}

/** Wheels on both sides at every place along the model, as wide apart as it is. */
export function wheels(axles: number[], apart: number, radius: number, wide = 0.24) {
	const one = wheel(radius, wide);

	return axles.flatMap((z) =>
		SIDES.map((side) => {
			const copy = one.clone();
			copy.position.set((side * (apart - wide)) / 2, radius, z);
			return copy;
		})
	);
}

export function wheel(radius: number, wide: number) {
	const [half, inner] = [wide / 2, 0.85 * radius];
	const tyre = mirrored([
		[0.8 * half, 2 * radius, -radius, radius],
		[half, 2 * inner, -inner, inner]
	]);
	const rim = [
		{ ...STEEL, on: disc(0, 0, 0.64 * radius) },
		{ ...RUBBER, on: disc(0, 0, 0.16 * radius) }
	];

	return painted(loft(tyre, 2, 'across'), rim, RUBBER, 0.7);
}
