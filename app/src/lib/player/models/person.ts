/** A figure as in a scale model, that walks, or sits on something. */
import { Group, MathUtils, Vector3 } from 'three';
import {
	ACCENT,
	GREY,
	loft,
	plain,
	RUBBER,
	SIDES,
	upright,
	WHITE,
	type Paint,
	type Slice
} from './kit.ts';

/** An arm or a leg, that turns in the shoulder or the hip and in the elbow or the knee. */
type Limb = {
	upper: Group;
	lower: Group;
	end: Group;
	/** Of both halves. */
	lengths: [number, number];
	/** An elbow goes to the back, which is -1, and a knee to the front. */
	way: 1 | -1;
};

const { degToRad } = MathUtils;

const [THIGH, SHIN, ANKLE] = [0.43, 0.42, 0.08];
const [ARM, FOREARM, HAND] = [0.28, 0.24, 0.08];

export function person() {
	const figure = new Group();
	const hips = new Group();
	const chest = new Group();
	figure.add(hips);
	hips.add(chest);

	const coat = upright(
		[
			[-0.13, 0.33, -0.11, 0.13],
			[-0.12, 0.35, -0.12, 0.14],
			[0, 0.34, -0.12, 0.13],
			[0.14, 0.31, -0.11, 0.11],
			[0.35, 0.39, -0.13, 0.11],
			[0.5, 0.42, -0.1, 0.11],
			[0.56, 0.27, -0.07, 0.09],
			[0.6, 0.12, -0.06, 0.07],
			[0.68, 0.11, -0.06, 0.05]
		],
		ACCENT
	);
	/** Between the open sides of the coat, so that you also stand out from the way behind you. */
	const shirt = upright(
		[
			[-0.1, 0.13, -0.13, 0],
			[0, 0.13, -0.138, 0],
			[0.14, 0.13, -0.128, 0],
			[0.35, 0.17, -0.148, 0],
			[0.5, 0.19, -0.118, 0],
			[0.6, 0.14, -0.08, 0.02]
		],
		WHITE
	);
	const backpack = upright(
		[
			[0.1, 0.2, 0.1, 0.16],
			[0.14, 0.29, 0.08, 0.27],
			[0.42, 0.28, 0.08, 0.25],
			[0.53, 0.2, 0.07, 0.18]
		],
		WHITE,
		3.5
	);
	const head = upright(
		[
			[0.62, 0.07, -0.08, 0.02],
			[0.66, 0.13, -0.1, 0.07],
			[0.75, 0.165, -0.105, 0.1],
			[0.82, 0.13, -0.075, 0.09],
			[0.845, 0.05, -0.02, 0.04]
		],
		WHITE
	);
	chest.add(coat, shirt, backpack, head);

	const arms = SIDES.map((side) => {
		const arm = limb(
			[
				[-ARM - 0.04, 0.07, -0.035, 0.035],
				[-ARM, 0.095, -0.045, 0.045],
				[-0.12, 0.105, -0.055, 0.055],
				[0, 0.12, -0.065, 0.065],
				[0.06, 0.06, -0.03, 0.03]
			],
			[
				[-FOREARM - 0.01, 0.07, -0.035, 0.035],
				[-FOREARM + 0.02, 0.08, -0.04, 0.04],
				[-0.05, 0.09, -0.045, 0.045],
				[0.04, 0.07, -0.035, 0.035]
			],
			ACCENT,
			[ARM, FOREARM + HAND],
			-1
		);
		const hand = upright(
			[
				[-FOREARM - 0.15, 0.04, -0.03, 0.02],
				[-FOREARM - 0.1, 0.06, -0.055, 0.04],
				[-FOREARM + 0.02, 0.055, -0.035, 0.03]
			],
			WHITE
		);
		arm.lower.add(hand);
		arm.upper.position.set(0.21 * side, 0.47, 0);
		arm.upper.rotation.z = 0.1 * side;
		chest.add(arm.upper);
		return arm;
	});

	const legs = SIDES.map((side) => {
		const leg = limb(
			[
				[-THIGH - 0.05, 0.09, -0.045, 0.045],
				[-THIGH, 0.125, -0.065, 0.06],
				[-0.2, 0.155, -0.085, 0.085],
				[0, 0.17, -0.09, 0.1],
				[0.06, 0.09, -0.05, 0.06]
			],
			[
				[-SHIN - 0.02, 0.1, -0.05, 0.055],
				[-SHIN + 0.02, 0.105, -0.05, 0.06],
				[-0.15, 0.115, -0.055, 0.07],
				[0, 0.12, -0.065, 0.06],
				[0.05, 0.09, -0.045, 0.045]
			],
			GREY,
			[THIGH, SHIN],
			1
		);
		const shoe = loft(
			[
				[-0.21, 0.05, -ANKLE, -0.04],
				[-0.16, 0.11, -ANKLE, -0.01],
				[-0.03, 0.105, -ANKLE, 0.05],
				[0.075, 0.08, -ANKLE, 0.02]
			],
			2.5
		);
		leg.end.add(plain(shoe, RUBBER));
		leg.upper.position.x = 0.085 * side;
		hips.add(leg.upper);
		return leg;
	});

	/** Where the figure is in a walk, in strides, and how far it goes: from 0 for standing to 1. */
	function walk(strides: number, reach: number) {
		const heights = legs.map((leg, index) => {
			const at = strides + index / 2;
			const hip = degToRad(reach * (6 + 23 * wave(at, 0.92)));
			const knee = degToRad(reach * (4 + 13 * peak(at, 0.15) + 57 * peak(at, 0.735)));
			const toes = degToRad(reach * (18 * peak(at, 0) - 50 * peak(at, 0.62)));
			turn(leg, hip, -knee);
			leg.end.rotation.x = toes + knee - hip;

			const swing = degToRad(reach * wave(at, 0.42));
			turn(arms[index], 20 * swing, degToRad(12) + reach * 0.2 + 8 * swing);

			return THIGH * Math.cos(hip) + SHIN * Math.cos(hip - knee) + depth(toes);
		});

		hips.position.y = Math.max(...heights);
		chest.rotation.set(-0.06 * reach, 0.09 * reach * wave(strides, 0.42), 0);
	}

	return { figure, hips, chest, arms, legs, walk };
}

/** From -1 to 1 and back in every stride, highest at one moment. */
function wave(strides: number, at: number) {
	return Math.cos(2 * Math.PI * (strides - at));
}

/** Shortly 1 at one moment of every stride, and 0 the rest of it. */
function peak(strides: number, at: number) {
	return ((1 + wave(strides, at)) / 2) ** 6;
}

/** How far the lowest point of a foot is under the ankle. */
function depth(toes: number) {
	return ANKLE * Math.cos(toes) + Math.max(0.05 * Math.sin(toes), -0.17 * Math.sin(toes));
}

function turn({ upper, lower }: Limb, first: number, second: number) {
	upper.rotation.x = first;
	lower.rotation.x = second;
}

/** Bends an arm or a leg so that it ends at a spot, with the hand or the foot level. */
export function bendTo(limb: Limb, target: Vector3) {
	const [first, second] = limb.lengths;
	const { y, z } = target.clone().sub(limb.upper.position);
	const far = Math.min(Math.hypot(y, z), first + second - 0.01);
	const ahead = Math.atan2(-z, -y);
	const inside = Math.acos((first ** 2 + far ** 2 - second ** 2) / (2 * first * far));
	const bend = Math.PI - Math.acos((first ** 2 + second ** 2 - far ** 2) / (2 * first * second));

	turn(limb, ahead + limb.way * inside, -limb.way * bend);
	limb.end.rotation.x = -limb.upper.rotation.x - limb.lower.rotation.x;
}

function limb(
	first: Slice[],
	second: Slice[],
	paint: Paint,
	lengths: Limb['lengths'],
	way: Limb['way']
): Limb {
	const [upper, lower, end] = [new Group(), new Group(), new Group()];
	upper.add(upright(first, paint), lower);
	lower.add(upright(second, paint), end);
	lower.position.y = -lengths[0];
	end.position.y = -lengths[1];

	return { upper, lower, end, lengths, way };
}
