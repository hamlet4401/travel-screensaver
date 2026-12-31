/** Everything you can travel with, as a small model. */
import { Group, type Object3D } from 'three';
import type { MoveScene } from '#lib/story/scene.ts';
import { person } from './person.ts';
import { bike, bus, car, ferry, metro, motorbike, plane, train, tram } from './vehicles.ts';

export type Model = MoveScene['by'];

type Made = {
	parts: Object3D[];
	/** After how many strides or turns it is, and how far it goes in one: from 0 to 1. */
	move?: (strides: number, reach: number) => void;
};

/** What every model is made of, and how large a metre of it is on the map, in pixels. */
const MODELS: Record<Model, { make: () => Made; metre: number }> = {
	plane: { make: plane, metre: 4 },
	bus: { make: bus, metre: 8.5 },
	car: { make: car, metre: 16 },
	train: { make: train, metre: 6.7 },
	tram: { make: tram, metre: 7.4 },
	metro: { make: metro, metre: 7 },
	ferry: { make: ferry, metre: 5.5 },
	bike: { make: bike, metre: 30 },
	motorbike: { make: motorbike, metre: 27 },
	foot: { make: walker, metre: 35 }
};

const ready: Partial<Record<Model, ReturnType<typeof assemble>>> = {};

export function modelOf(by: Model) {
	return (ready[by] ??= assemble(by));
}

function assemble(by: Model) {
	const { make, metre } = MODELS[by];
	const { parts, move } = make();
	const group = new Group().add(...parts);
	group.scale.setScalar(metre);

	return { group, move };
}

function walker(): Made {
	const { figure, walk } = person();
	return { parts: [figure], move: walk };
}
