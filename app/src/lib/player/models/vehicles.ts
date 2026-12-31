import { TorusGeometry, Vector3, type Mesh } from 'three';
import {
	ACCENT,
	all,
	box,
	disc,
	GLASS,
	LAMP,
	loft,
	mirrored,
	painted,
	plain,
	REAR_LAMP,
	RUBBER,
	shape,
	SIDES,
	STEEL,
	tube,
	turned,
	upright,
	wheel,
	wheels,
	WHITE,
	WINDOW,
	type Coat,
	type Slice
} from './kit.ts';
import { bendTo, person } from './person.ts';

export function plane() {
	const hull: Slice[] = [
		[-14.2, 0.1, 2.85, 2.95],
		[-14.1, 1.6, 2.1, 3.7],
		[-12.6, 3.4, 1.5, 4.8],
		[-10, 4.2, 1.3, 5.5],
		[5, 4.2, 1.3, 5.5],
		[9.5, 3.4, 2.1, 5.5],
		[13.4, 1.3, 4.1, 5.4],
		[14.2, 0.3, 4.9, 5.2]
	];
	const windscreen = shape([
		[-13.1, 3.8],
		[-12.4, 6],
		[-11.4, 6],
		[-11.7, 3.95]
	]);
	const wing: Slice[] = [
		[1.5, 0.75, -4.6, 2.8],
		[5.2, 0.5, -1.9, 3],
		[14.3, 0.2, 4.4, 6.1],
		[14.8, 0.1, 4.7, 6.2]
	];
	const tail: Slice[] = [
		[0.4, 0.4, 9.6, 13],
		[5.2, 0.18, 12.6, 14.4],
		[5.5, 0.1, 13.1, 14.5]
	];

	return {
		parts: [
			painted(loft(hull), [
				{ ...GLASS, on: windscreen },
				{ ...WINDOW, on: panes(-9.6, 8.6, 0.42, 3.75, 0.5, 0.4) }
			]),
			placed(plain(loft(mirrored(wing), 2, 'across'), WHITE), 0, 2.3),
			placed(plain(loft(mirrored(tail), 2, 'across'), WHITE), 0, 4.5),
			upright(
				[
					[4.9, 0.3, 6.4, 13.2],
					[5.6, 0.44, 8.4, 13.4],
					[10, 0.24, 12.2, 14.8],
					[10.5, 0.12, 12.9, 14.9]
				],
				ACCENT
			),
			...SIDES.flatMap((side) => [
				placed(
					plain(
						loft([
							[-5.4, 1.75, -0.88, 0.88],
							[-5.2, 2.1, -1.05, 1.05],
							[-3, 2.1, -1.05, 1.05],
							[-1, 1.2, -0.5, 0.7]
						]),
						WHITE
					),
					5 * side,
					1.35
				),
				placed(
					plain(
						loft([
							[-5.44, 1.5, -0.75, 0.75],
							[-5.2, 1.5, -0.75, 0.75]
						]),
						GLASS
					),
					5 * side,
					1.35
				),
				placed(
					upright(
						[
							[-0.1, 0.16, 4.6, 6.2],
							[0.5, 0.16, 5, 6.4],
							[2, 0.08, 6.3, 7]
						],
						ACCENT
					),
					14.8 * side,
					2.3
				)
			])
		]
	};
}

export function bus() {
	const body: Slice[] = [
		[-5, 1.9, 0.5, 2.7],
		[-4.97, 2.4, 0.36, 3],
		[-4.5, 2.5, 0.3, 3.1],
		[4.6, 2.5, 0.3, 3.1],
		[4.97, 2.42, 0.36, 3],
		[5, 2, 0.5, 2.75]
	];
	const axles = [-3.1, 2.9];

	return {
		parts: [
			painted(loft(body, 7), [
				{ ...ACCENT, on: box(-5, 0, 10, 0.8) },
				{ ...GLASS, on: all([box(-5, 1.2, 9.75, 1.45, 0.1), box(4.9, 1.45, 0.2, 1.2)]) },
				{ ...WINDOW, on: panes(-4.1, 4.6, 1.3, 1.35, 1.15, 0.14) },
				...lamps(-5, 5, 0.75, 0.16),
				...arches(axles, 0.5)
			]),
			plain(
				loft(
					[
						[0.2, 1.5, 3, 3.2],
						[0.5, 1.7, 3, 3.34],
						[3, 1.7, 3, 3.34],
						[3.3, 1.5, 3, 3.2]
					],
					6
				),
				WHITE
			),
			plain(loft(block(-3.2, -2, 1.2, 2.9, 3.16), 6), GLASS),
			...wheels(axles, 2.54, 0.5)
		]
	};
}

export function car() {
	const body: Slice[] = [
		[-2.02, 1.3, 0.36, 0.6],
		[-1.98, 1.62, 0.26, 0.7],
		[-1.5, 1.78, 0.2, 0.82],
		[-0.7, 1.8, 0.18, 0.93],
		[1.3, 1.8, 0.18, 0.97],
		[1.92, 1.68, 0.26, 0.93],
		[2, 1.4, 0.4, 0.82]
	];
	const cabin: Slice[] = [
		[-1.05, 1.2, 0.7, 0.86],
		[-0.95, 1.4, 0.7, 0.92],
		[-0.15, 1.5, 0.7, 1.42],
		[0.5, 1.5, 0.7, 1.5],
		[1.2, 1.46, 0.7, 1.42],
		[1.85, 1.35, 0.7, 0.98],
		[1.9, 1.2, 0.7, 0.9]
	];
	const axles = [-1.25, 1.25];

	return {
		parts: [
			painted(loft(body, 3.5), [
				{ ...ACCENT, on: box(-0.9, 0.18, 1.8, 0.26) },
				...lamps(-2.02, 2, 0.6, 0.1),
				...arches(axles, 0.32)
			]),
			painted(
				loft(cabin, 4.5),
				[{ ...WHITE, on: all([box(-0.16, 1.32, 1.4, 0.3), box(0.42, 0.9, 0.08, 0.6)]) }],
				GLASS,
				0.25
			),
			...wheels(axles, 1.82, 0.32, 0.22)
		]
	};
}

export function train() {
	const front: Slice[] = [
		[-9.3, 0.9, 0.5, 1.1],
		[-9.2, 1.9, 0.35, 1.5],
		[-8.3, 2.6, 0.25, 2.3],
		[-7, 2.8, 0.2, 3.15],
		[-5.8, 2.8, 0.2, 3.35],
		...end(-0.2, 2.8, 0.2, 3.35)
	];
	const windscreen = shape([
		[-8.1, 1.95],
		[-7.7, 3.4],
		[-6.6, 3.4],
		[-6.9, 2.4],
		[-7.3, 1.95]
	]);

	return {
		parts: rails(
			[front, turned(front)],
			[
				{ ...ACCENT, on: box(-9.4, 1.05, 18.8, 0.28) },
				{ ...GLASS, on: atBothEnds(windscreen) },
				...windows(1.75, 2.6, [
					[-5.85, -0.4],
					[0.4, 5.85]
				]),
				...lamps(-9.3, 9.3, 0.75, 0.16)
			]
		)
	};
}

export function tram() {
	const front: Slice[] = [
		[-7.2, 1.7, 0.6, 2.5],
		[-7.15, 2.2, 0.35, 2.9],
		[-6.5, 2.5, 0.2, 3.2],
		...end(-2.55, 2.5, 0.2, 3.25)
	];
	const middle = mirrored(end(2.25, 2.5, 0.2, 3.25));

	return {
		parts: [
			...rails(
				[front, middle, turned(front)],
				[
					{ ...ACCENT, on: box(-7.3, 0, 14.6, 0.95) },
					{ ...GLASS, on: atBothEnds(box(-7.3, 1.2, 1.3, 1.55)) },
					...windows(1.2, 2.75, [
						[-6.1, -2.75],
						[-2.05, 2.05],
						[2.75, 6.1]
					]),
					...lamps(-7.2, 7.2, 0.98, 0.14)
				]
			),
			plain(
				loft(
					[
						[-1.5, 1.2, 3.1, 3.4],
						[1.5, 1.2, 3.1, 3.4]
					],
					6
				),
				WHITE
			),
			tube([0, 3.4, 0.9], [0, 3.95, -0.5], 0.05, RUBBER),
			tube([0, 3.95, -0.5], [0, 4.5, 0.4], 0.05, RUBBER),
			tube([-0.75, 4.5, 0.4], [0.75, 4.5, 0.4], 0.06, RUBBER)
		]
	};
}

export function metro() {
	const front: Slice[] = [
		[-7.6, 2.1, 0.5, 2.8],
		[-7.56, 2.5, 0.3, 3.1],
		[-7.1, 2.7, 0.2, 3.2],
		...end(-0.2, 2.7, 0.2, 3.25)
	];
	const doors = [-5.6, -2, 2, 5.6];

	return {
		parts: rails(
			[front, turned(front)],
			[
				{ ...GLASS, on: atBothEnds(box(-7.7, 1.3, 0.9, 1.5)) },
				...windows(1.5, 2.55, [
					[-4.8, -2.8],
					[-1.2, -0.4],
					[0.4, 1.2],
					[2.8, 4.8]
				]),
				{ ...ACCENT, on: all(doors.map((z) => box(z - 0.65, 0.3, 1.3, 2.45, 0.1))) },
				{ ...WINDOW, on: all(doors.map((z) => box(z - 0.45, 1.5, 0.9, 1.05, 0.1))) },
				...lamps(-7.6, 7.6, 0.75, 0.18)
			]
		)
	};
}

export function ferry() {
	const hull: Slice[] = [
		[-10, 0.2, 1.5, 2.6],
		[-9.5, 1.4, 0.7, 2.5],
		[-7.4, 3.9, 0.1, 2.25],
		[-4.4, 5.3, 0, 2.05],
		[8.8, 5.4, 0, 2],
		[9.9, 5.2, 0.1, 2],
		[10, 4.8, 0.3, 1.9]
	];
	const portholes = Array.from({ length: 14 }, (_, index) => disc(1.1 * index - 5.6, 1.45, 0.17));

	return {
		parts: [
			painted(loft(hull, 5), [
				{ ...ACCENT, on: box(-10.1, 0, 20.2, 0.95) },
				{ ...WINDOW, on: all(portholes) }
			]),
			house(-5.4, 7.6, 4.5, 1.9, 3.5),
			house(-4.6, 4.4, 3.7, 3.4, 4.9),
			painted(loft(block(-4.2, -2.7, 4.3, 4.8, 5.9), 6), [
				{ ...GLASS, on: box(-4.3, 5.15, 1.5, 0.5) }
			]),
			painted(
				loft(
					[
						[4.7, 1.4, 1.1, 3],
						[6.9, 1.2, 1.7, 3.3],
						[7, 1.1, 1.8, 3.25]
					],
					2,
					'upright'
				),
				[{ ...WHITE, on: box(0, 5.9, 5, 0.4) }],
				ACCENT
			)
		]
	};
}

/** A deck with lit windows all around. */
function house(front: number, back: number, wide: number, low: number, high: number) {
	const middle = (low + high) / 2;

	return painted(loft(block(front, back, wide, low, high), 6), [
		{ ...GLASS, on: box(front - 0.1, middle - 0.15, back - front + 0.2, 0.62) },
		{ ...WINDOW, on: panes(front + 0.4, back - 0.3, 0.7, middle - 0.1, 0.52, 0.16) }
	]);
}

export function bike() {
	const { figure, hips, legs } = rider(0.94, 0.2, 0.42, new Vector3(0, 1.02, -0.4));
	const [back, front] = [new Vector3(0, 0.34, 0.52), new Vector3(0, 0.34, -0.54)];
	const [pedals, saddle, bar] = [
		new Vector3(0, 0.3, 0.02),
		new Vector3(0, 0.84, 0.2),
		new Vector3(0, 0.98, -0.42)
	];

	function move(strides: number) {
		legs.forEach((leg, index) => {
			const angle = 2 * Math.PI * (strides + index / 2);
			const spot = new Vector3(
				0,
				pedals.y + 0.08 + 0.16 * Math.cos(angle),
				pedals.z - 0.16 * Math.sin(angle)
			);
			bendTo(leg, spot.sub(hips.position));
		});
	}

	return {
		parts: [
			figure,
			...[back, front].map(({ y, z }) =>
				placed(plain(new TorusGeometry(0.32, 0.028, 12, 64).rotateY(Math.PI / 2), RUBBER), 0, y, z)
			),
			...[
				[back, pedals],
				[back, saddle],
				[pedals, saddle],
				[pedals, new Vector3(0, 0.8, -0.38)],
				[new Vector3(0, 0.74, 0.16), new Vector3(0, 0.84, -0.4)],
				[front, bar]
			].map(([from, to]) => tube(from.toArray(), to.toArray(), 0.026, ACCENT)),
			tube([-0.23, 1.02, -0.38], [0.23, 1.02, -0.38], 0.02, RUBBER),
			plain(
				loft([
					[0, 0.05, 0.83, 0.87],
					[0.1, 0.09, 0.82, 0.88],
					[0.24, 0.16, 0.82, 0.88],
					[0.28, 0.1, 0.83, 0.88]
				]),
				RUBBER
			)
		],
		move
	};
}

export function motorbike() {
	const { figure, hips, chest, legs } = rider(0.86, 0.28, 0.3, new Vector3(0, 1.04, -0.42));
	const helmet: Slice[] = [
		[0.63, 0.15, -0.09, 0.07],
		[0.67, 0.22, -0.15, 0.12],
		[0.77, 0.25, -0.155, 0.14],
		[0.86, 0.2, -0.1, 0.11],
		[0.9, 0.08, -0.03, 0.05]
	];
	chest.add(
		painted(loft(helmet, 2, 'upright'), [{ ...GLASS, on: box(-0.2, 0.72, 0.14, 0.09, 0.02) }])
	);
	for (const leg of legs) {
		bendTo(leg, new Vector3(0, 0.4, 0.12).sub(hips.position));
	}
	const one = wheel(0.32, 0.15);

	return {
		parts: [
			figure,
			...[-0.76, 0.7].map((z) => placed(one.clone(), 0, 0.32, z)),
			plain(
				loft([
					[-0.32, 0.14, 0.4, 0.7],
					[-0.24, 0.3, 0.28, 0.74],
					[0.3, 0.32, 0.26, 0.74],
					[0.42, 0.18, 0.34, 0.7]
				]),
				RUBBER
			),
			painted(
				loft([
					[-0.5, 0.16, 0.76, 0.92],
					[-0.3, 0.34, 0.66, 1.02],
					[0, 0.34, 0.64, 0.98],
					[0.24, 0.24, 0.64, 0.84],
					[0.6, 0.24, 0.68, 0.84],
					[0.95, 0.14, 0.8, 0.92],
					[1.02, 0.06, 0.88, 0.94]
				]),
				[
					{ ...ACCENT, on: box(-0.5, 0.6, 1.5, 0.2) },
					{ ...REAR_LAMP, on: box(0.96, 0.7, 0.2, 0.3) }
				]
			),
			painted(
				loft([
					[-0.74, 0.1, 0.88, 0.96],
					[-0.7, 0.19, 0.84, 1.02],
					[-0.58, 0.24, 0.84, 1.1],
					[-0.46, 0.18, 0.9, 1.16]
				]),
				[{ ...LAMP, on: box(-0.8, 0.84, 0.12, 0.14) }]
			),
			plain(
				loft([
					[0.1, 0.2, 0.84, 0.88],
					[0.2, 0.27, 0.82, 0.9],
					[0.7, 0.24, 0.84, 0.93],
					[0.78, 0.14, 0.86, 0.92]
				]),
				RUBBER
			),
			tube([-0.34, 1.06, -0.4], [0.34, 1.06, -0.4], 0.025, RUBBER),
			tube([0.19, 0.34, 0.1], [0.2, 0.46, 0.86], 0.05, STEEL),
			...SIDES.flatMap((side) => [
				tube([0.11 * side, 0.32, -0.76], [0.11 * side, 1, -0.46], 0.03, STEEL),
				tube([0.11 * side, 0.32, 0.7], [0.11 * side, 0.46, 0.2], 0.035, RUBBER)
			])
		]
	};
}

/** Someone who sits this high and this far back, and leans forward with both hands on a handlebar. */
function rider(high: number, back: number, lean: number, bar: Vector3) {
	const someone = person();
	const { hips, chest, arms } = someone;
	hips.position.set(0, high, back);
	chest.rotation.x = -lean;

	const hands = chest.worldToLocal(bar);
	for (const arm of arms) {
		arm.upper.rotation.z = 0;
		bendTo(arm, hands);
	}

	return someone;
}

/** Carriages one behind the other, with something dark under them and in between. */
function rails(carriages: Slice[][], coats: Coat[]) {
	/** From the middle to where the front starts, and the back as well. */
	const far = -carriages[0][2][0];

	return [
		...carriages.map((slices) =>
			painted(loft(slices, 6), [...coats, { ...RUBBER, on: box(-far, 0, 2 * far, 0.42) }])
		),
		plain(loft(block(1 - far, far - 1, 2.1, 0.5, 2.95), 6), RUBBER)
	];
}

/** The end of a carriage where the next one follows. */
function end(at: number, wide: number, low: number, high: number): Slice[] {
	return [
		[at - 0.3, wide, low, high],
		[at - 0.03, wide - 0.05, low, high - 0.03],
		[at, wide - 0.25, low + 0.1, high - 0.15]
	];
}

function block(front: number, back: number, wide: number, low: number, high: number): Slice[] {
	return [
		[front, wide - 0.2, low, high - 0.12],
		[front + 0.05, wide - 0.05, low, high - 0.03],
		[front + 0.3, wide, low, high],
		[back - 0.3, wide, low, high],
		[back - 0.05, wide - 0.05, low, high - 0.03],
		[back, wide - 0.2, low, high - 0.12]
	];
}

/** Rows of lit windows, all in one dark band. */
function windows(low: number, high: number, rows: [from: number, to: number][]): Coat[] {
	const [front, back] = [rows[0][0] - 0.15, rows.at(-1)![1] + 0.15];
	const lit = rows.map(([from, to]) => panes(from, to, 1.1, low + 0.12, high - low - 0.24, 0.14));

	return [
		{ ...GLASS, on: box(front, low, back - front, high - low, 0.12) },
		{ ...WINDOW, on: all(lit) }
	];
}

/** A row of windows that are about this long, so that nothing is left over at the end. */
function panes(from: number, to: number, long: number, low: number, high: number, between: number) {
	const count = Math.round((to - from + between) / (long + between));
	const step = (to - from + between) / count;

	return all(
		Array.from({ length: count }, (_, index) =>
			box(from + index * step, low, step - between, high, Math.min(long, high) / 6)
		)
	);
}

/** White light in front and red light at the back. */
function lamps(front: number, back: number, low: number, high: number): Coat[] {
	return [
		{ ...LAMP, on: box(front - 0.1, low, 0.3, high) },
		{ ...REAR_LAMP, on: box(back - 0.2, low, 0.3, high) }
	];
}

/** Dark room for the wheels. */
function arches(axles: number[], radius: number): Coat[] {
	return [{ ...GLASS, on: all(axles.map((z) => disc(z, radius, 1.2 * radius))) }];
}

function atBothEnds(path: Path2D) {
	const both = new Path2D(path);
	both.addPath(path, new DOMMatrix().scale(-1, 1));
	return both;
}

function placed(mesh: Mesh, x: number, y: number, z = 0) {
	mesh.position.set(x, y, z);
	return mesh;
}
