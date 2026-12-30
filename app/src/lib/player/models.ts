/**
 * Everything you can travel with, as a small white model. The parts are in metres, with x to the right,
 * y up from the ground and the nose at -z.
 */
import {
	Box3,
	BufferGeometry,
	CapsuleGeometry,
	CatmullRomCurve3,
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	LatheGeometry,
	Mesh,
	MeshStandardMaterial,
	Shape,
	TorusGeometry,
	Vector2,
	Vector3,
	type Material
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MoveScene } from '#lib/story/scene.ts';

/** How you travel, or `still` while you stay somewhere. */
export type Model = MoveScene['by'] | 'still';

type Spot = [x: number, y: number, z: number];
type Outline = [number, number][];

const WHITE = new MeshStandardMaterial({ color: '#fbfaf7', roughness: 0.85 });
const GLASS = new MeshStandardMaterial({ color: '#22262a', roughness: 0.35 });
const RUBBER = new MeshStandardMaterial({ color: '#33383c', roughness: 0.85 });
/** Gets its colour from the light. */
export const ACCENT = new MeshStandardMaterial({ roughness: 0.7 });

const SIDES = [-1, 1];

/** What every model is made of, and how long it is on the map, in pixels. */
const MODELS: Record<Model, { parts: () => Mesh[]; length: number }> = {
	plane: { parts: plane, length: 250 },
	bus: { parts: bus, length: 230 },
	car: { parts: car, length: 170 },
	train: { parts: train, length: 300 },
	tram: { parts: tram, length: 260 },
	metro: { parts: metro, length: 260 },
	ferry: { parts: ferry, length: 260 },
	bike: { parts: bike, length: 130 },
	motorbike: { parts: motorbike, length: 140 },
	foot: { parts: foot, length: 140 },
	still: { parts: still, length: 74 }
};

const made: Partial<Record<Model, Group>> = {};

export function modelOf(by: Model) {
	return (made[by] ??= make(by));
}

function make(by: Model) {
	const { parts, length } = MODELS[by];
	const model = new Group().add(...parts());
	const { z } = new Box3().setFromObject(model).getSize(new Vector3());
	model.scale.setScalar(length / z);

	return model;
}

function plane() {
	const hull: Outline = [
		[0, 0],
		[0.55, 0.25],
		[1.05, 0.9],
		[1.5, 2],
		[1.85, 3.8],
		[1.95, 6],
		[1.95, 24],
		[1.75, 28],
		[1.2, 33],
		[0.55, 37],
		[0, 38]
	];
	const curve = new CatmullRomCurve3(
		hull.map(([radius, far]) => new Vector3(radius, far)),
		false,
		'centripetal'
	);
	const points = curve.getPoints(80).map(({ x, y }) => new Vector2(x, y));
	const fin: Outline = [
		[12, 0],
		[17.4, 0],
		[18.6, 6.2],
		[16.7, 6.2]
	];

	return [
		part(new LatheGeometry(points, 48).rotateX(Math.PI / 2).translate(0, 3, -19), WHITE),
		block([2.1, 0.5, 1], [0, 4.2, -16.7], GLASS, 0.2, 0.55),
		fromTheSide(fin, 0.4, ACCENT, [0, 4.2, 0]),
		...SIDES.flatMap((side) => [
			fromAbove(
				[
					[side, -4.5],
					[17 * side, 6.2],
					[17 * side, 8.1],
					[side, 3.2]
				],
				0.5,
				WHITE,
				[0, 2.1, 0]
			),
			fromAbove(
				[
					[0.3 * side, 13.2],
					[6.3 * side, 17],
					[6.3 * side, 18.3],
					[0.3 * side, 17]
				],
				0.3,
				WHITE,
				[0, 3.6, 0]
			),
			block([0.22, 2, 1.5], [17.1 * side, 3.2, 7.4], ACCENT, 0.1, -0.35),
			tube([5.7 * side, 1, -3.8], [5.7 * side, 1, -1.4], 1.05, WHITE),
			part(new CylinderGeometry(0.86, 0.86, 0.3).rotateX(Math.PI / 2), GLASS, [
				5.7 * side,
				1,
				-4.75
			])
		])
	];
}

function bus() {
	return [
		block([2.55, 2.75, 11.6], [0, 1.85, 0], WHITE, 0.38),
		block([2.6, 1.05, 10.7], [0, 2.2, 0.1], GLASS),
		block([2.25, 1.5, 0.3], [0, 2.05, -5.72], GLASS),
		block([2.1, 0.95, 0.3], [0, 2.35, 5.72], GLASS),
		...[-3.4, -1.1, 1.2, 3.5].map((z) => block([2.63, 1.08, 0.16], [0, 2.2, z], WHITE, 0.04)),
		block([2.6, 0.2, 11.3], [0, 1.12, 0], ACCENT, 0.08),
		block([1.7, 0.3, 3.2], [0, 3.32, 1.6], WHITE),
		...wheels([-3.7, 3.4], 1.12, 0.52, 0.34)
	];
}

function car() {
	const body: Outline = [
		[-1.85, 0.55],
		[-1.85, 0.62],
		[-0.9, 0.74],
		[1.7, 0.78],
		[1.85, 0.68],
		[1.85, 0.55]
	];
	const windows: Outline = [
		[-0.95, 0.9],
		[-0.3, 1.34],
		[1.05, 1.36],
		[1.6, 0.9]
	];

	return [
		fromTheSide(body, 1.84, WHITE, [0, 0, 0], 0.28),
		fromTheSide(windows, 1.54, GLASS, [0, 0, 0], 0.18),
		block([1.4, 0.12, 1.46], [0, 1.52, 0.4], WHITE, 0.06),
		block([1.88, 0.12, 2.1], [0, 0.56, 0], ACCENT, 0.05),
		...wheels([-1.3, 1.25], 0.82, 0.36, 0.24)
	];
}

function train() {
	const nose: Outline = [
		[-0.4, 0.75],
		[2.3, 0.75],
		[2.45, 1.3],
		[2, 2],
		[0.7, 3.4],
		[-0.4, 3.55]
	];

	return [
		...carriages(2, 6.4),
		...SIDES.flatMap((end) => [
			fromTheSide(
				nose.map(([z, y]) => [z * end, y]),
				2.6,
				WHITE,
				[0, 0, 6.5 * end]
			),
			block([2, 0.2, 1.5], [0, 2.8, 7.9 * end], GLASS, 0.08, 0.82 * end)
		])
	];
}

function tram() {
	return [
		...carriages(3, 4.8),
		...SIDES.map((end) => block([2.2, 1.6, 0.3], [0, 2.35, 7.6 * end], GLASS)),
		tube([0, 3.7, 0.9], [0, 4.4, -0.2], 0.06, RUBBER),
		tube([0, 4.4, -0.2], [0, 5, 0.6], 0.06, RUBBER),
		tube([-0.8, 5, 0.6], [0.8, 5, 0.6], 0.06, RUBBER)
	];
}

function metro() {
	return [
		...carriages(2, 7.8),
		...SIDES.map((end) => block([2.2, 1.6, 0.3], [0, 2.35, 7.9 * end], GLASS)),
		...[-5.9, -2.1, 2.1, 5.9].map((z) => block([2.8, 2.2, 1], [0, 1.95, z], ACCENT, 0.06))
	];
}

function ferry() {
	const bow = Array.from({ length: 13 }, (_, index) => 1 - index / 12).map(
		(ahead): [number, number] => [3 * (1 - ahead ** 2), -2 - 8 * ahead]
	);
	const hull: Outline = [
		...bow,
		[3, 9],
		[2.6, 9.6],
		[-2.6, 9.6],
		[-3, 9],
		...bow
			.slice(1)
			.reverse()
			.map(([x, z]): [number, number] => [-x, z])
	];

	return [
		fromAbove(hull, 0.7, ACCENT, [0, 0.35, 0]),
		fromAbove(hull, 1.5, WHITE, [0, 1.4, 0]),
		block([4.8, 1.7, 11], [0, 2.9, 2.6], WHITE, 0.3),
		block([4.86, 0.7, 10], [0, 3.05, 2.6], GLASS),
		block([4.2, 1.5, 6.5], [0, 4.4, 1.2], WHITE, 0.3),
		block([4.26, 0.7, 5.6], [0, 4.55, 1], GLASS),
		part(new CylinderGeometry(0.7, 0.85, 2), ACCENT, [0, 5.8, 2.8])
	];
}

function bike() {
	const [back, front]: Spot[] = [
		[0, 0.34, 0.52],
		[0, 0.34, -0.54]
	];
	const [pedals, saddle, handlebar]: Spot[] = [
		[0, 0.3, 0.06],
		[0, 0.88, 0.22],
		[0, 0.98, -0.4]
	];

	return [
		...[back, front].map((spot) =>
			part(new TorusGeometry(0.32, 0.035, 12, 48).rotateY(Math.PI / 2), RUBBER, spot)
		),
		tube(back, pedals, 0.03, ACCENT),
		tube(back, saddle, 0.03, ACCENT),
		tube(pedals, saddle, 0.035, ACCENT),
		tube(pedals, handlebar, 0.035, ACCENT),
		tube([0, 0.78, 0.19], [0, 0.84, -0.42], 0.035, ACCENT),
		tube(front, handlebar, 0.035, ACCENT),
		tube([-0.26, 1, -0.38], [0.26, 1, -0.38], 0.03, RUBBER),
		block([0.16, 0.08, 0.3], [0, 0.94, 0.24], RUBBER, 0.035)
	];
}

function motorbike() {
	return [
		...[-0.74, 0.68].map((z) =>
			part(new TorusGeometry(0.24, 0.08, 16, 48).rotateY(Math.PI / 2), RUBBER, [0, 0.32, z])
		),
		block([0.36, 0.36, 0.56], [0, 0.46, 0], RUBBER, 0.1),
		block([0.38, 0.3, 0.56], [0, 0.84, -0.18], WHITE, 0.14, 0.12),
		block([0.4, 0.1, 0.36], [0, 0.8, -0.16], ACCENT, 0.05, 0.12),
		block([0.28, 0.12, 0.6], [0, 0.82, 0.34], RUBBER, 0.055, -0.08),
		block([0.22, 0.14, 0.4], [0, 0.86, 0.7], WHITE, 0.06, -0.3),
		block([0.24, 0.24, 0.2], [0, 0.92, -0.58], WHITE, 0.09),
		tube([-0.36, 1.06, -0.4], [0.36, 1.06, -0.4], 0.035, RUBBER),
		tube([0.2, 0.34, 0], [0.2, 0.44, 0.8], 0.06, WHITE),
		...SIDES.flatMap((side) => [
			tube([0.11 * side, 0.32, -0.74], [0.11 * side, 1, -0.44], 0.035, WHITE),
			tube([0.11 * side, 0.32, 0.68], [0.11 * side, 0.46, 0.1], 0.035, WHITE)
		])
	];
}

/** An arrow with a fold over its whole length, so that both halves catch the light in their own way. */
function foot() {
	const [nose, left, right, tail, top] = [
		[0, 0, -1.25],
		[-0.9, 0, 0.95],
		[0.9, 0, 0.95],
		[0, 0, 0.55],
		[0, 0.42, 0.55]
	].map(([x, y, z]) => new Vector3(x, y, z));
	const fold = new BufferGeometry().setFromPoints(
		[
			[nose, left, top],
			[nose, top, right],
			[left, tail, top],
			[tail, right, top]
		].flat()
	);
	fold.computeVertexNormals();
	const rim: Outline = [
		[0, -1.62],
		[1.18, 1.26],
		[0, 0.74],
		[-1.18, 1.26]
	];

	return [fromAbove(rim, 0.3, WHITE, [0, 0.3, 0]), part(fold, ACCENT, [0, 0.45, 0])];
}

function still() {
	return [
		part(new CylinderGeometry(1, 1, 0.16, 64), WHITE, [0, 0.2, 0]),
		part(new CylinderGeometry(0.74, 0.74, 0.12, 64), ACCENT, [0, 0.3, 0])
	];
}

/** One behind the other, with bellows in between. */
function carriages(count: number, length: number) {
	const gap = 0.4;
	const middles = Array.from(
		{ length: count },
		(_, index) => (index - (count - 1) / 2) * (length + gap)
	);

	return [
		block([2.2, 2.6, middles[count - 1] - middles[0]], [0, 2, 0], RUBBER),
		...middles.flatMap((z) => [
			block([2.7, 3.1, length], [0, 2.15, z], WHITE, 0.35),
			block([2.75, 0.95, length - 0.9], [0, 2.55, z], GLASS),
			block([2.75, 0.18, length - 0.5], [0, 1.55, z], ACCENT, 0.06),
			block([2.1, 0.6, 0.6 * length], [0, 0.4, z], RUBBER)
		])
	];
}

/** On both sides, at every place along the model. */
function wheels(places: number[], side: number, radius: number, width: number) {
	return places.flatMap((z) =>
		SIDES.map((x) =>
			part(new CylinderGeometry(radius, radius, width, 28).rotateZ(Math.PI / 2), RUBBER, [
				x * side,
				radius,
				z
			])
		)
	);
}

function block(
	[width, height, depth]: Spot,
	spot: Spot,
	material: Material,
	round = 0.12,
	tilt = 0
) {
	const mesh = part(new RoundedBoxGeometry(width, height, depth, 6, round), material, spot);
	mesh.rotation.x = tilt;

	return mesh;
}

function tube(start: Spot, end: Spot, radius: number, material: Material) {
	const [from, to] = [new Vector3(...start), new Vector3(...end)];
	const mesh = part(new CapsuleGeometry(radius, from.distanceTo(to), 8, 24), material);
	mesh.position.lerpVectors(from, to, 0.5);
	mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), to.sub(from).normalize());

	return mesh;
}

/** An outline of x and z that gets a height. */
function fromAbove(outline: Outline, height: number, material: Material, spot?: Spot) {
	const flipped = outline.map(([x, z]): [number, number] => [x, -z]);

	return part(plate(flipped, height).rotateX(-Math.PI / 2), material, spot);
}

/** An outline of z and y that gets a width. */
function fromTheSide(
	outline: Outline,
	width: number,
	material: Material,
	spot?: Spot,
	round?: number
) {
	const flipped = outline.map(([z, y]): [number, number] => [-z, y]);

	return part(plate(flipped, width, round).rotateY(Math.PI / 2), material, spot);
}

function plate(outline: Outline, thickness: number, round = Math.min(thickness / 4, 0.12)) {
	const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
	const depth = thickness - 2 * round;
	const solid = new ExtrudeGeometry(shape, {
		depth,
		bevelSize: round,
		bevelThickness: round,
		bevelSegments: 4
	});

	return toCreasedNormals(solid, Math.PI / 6).translate(0, 0, -depth / 2);
}

function part(geometry: BufferGeometry, material: Material, [x, y, z]: Spot = [0, 0, 0]) {
	const mesh = new Mesh(geometry, material);
	mesh.position.set(x, y, z);
	mesh.castShadow = mesh.receiveShadow = true;

	return mesh;
}
