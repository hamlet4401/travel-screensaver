/** Takes pictures of the models, the way the map is seen and in the same light. */
import {
	Color,
	DirectionalLight,
	MathUtils,
	Mesh,
	NeutralToneMapping,
	PerspectiveCamera,
	PlaneGeometry,
	PMREMGenerator,
	Scene,
	ShadowMaterial,
	VSMShadowMap,
	WebGLRenderer
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { modelOf, type Model } from './models/index.ts';
import { lightLamps } from './models/kit.ts';
import { LIGHT } from './style.ts';

type Shot = {
	by: Model;
	/** Where the nose points, in degrees from the top of the screen. */
	yaw: number;
	/** How far the map is tilted, in degrees. */
	pitch: number;
	/** How high the model is above the map, in pixels. */
	height: number;
	/** How many strides or turns it has made, and how far it goes in one: from 0 to 1. */
	strides: number;
	reach: number;
	/** From 0 by day to 1 in the evening. */
	evening: number;
	pixelRatio: number;
};

const { degToRad, lerp } = MathUtils;

/** The sides of a picture, in pixels, and how far a shadow can fall in it. */
export const SIZE = 360;
const SHADOW_REACH = 180;

/** From this far away, with so little in sight, everything looks as flat as the map does. */
const SIGHT = 6;
const DISTANCE = SIZE / 2 / Math.tan(degToRad(SIGHT / 2));

const canvas = new OffscreenCanvas(SIZE, SIZE);
const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = VSMShadowMap;
renderer.toneMapping = NeutralToneMapping;

const camera = new PerspectiveCamera(SIGHT, 1, DISTANCE - SIZE, DISTANCE + SIZE);

const [, around, above] = LIGHT;
const sun = new DirectionalLight();
sun.position.setFromSphericalCoords(SIZE, degToRad(above), degToRad(180 - around));
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.blurSamples = 16;
sun.shadow.normalBias = 0.6;
sun.shadow.bias = -0.0005;
Object.assign(sun.shadow.camera, {
	left: -SHADOW_REACH,
	right: SHADOW_REACH,
	top: SHADOW_REACH,
	bottom: -SHADOW_REACH,
	near: 0,
	far: 2 * SIZE
});
const shadow = new ShadowMaterial();
const floor = new Mesh(new PlaneGeometry(2 * SIZE, 2 * SIZE).rotateX(-Math.PI / 2), shadow);
floor.receiveShadow = true;

const scene = new Scene().add(sun, floor);
scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

/** Takes a first picture of every model, because that takes much longer than all the next ones. */
export function prepare(models: Iterable<Model>, pixelRatio: number) {
	const start = { yaw: 0, pitch: 0, height: 0, strides: 0, reach: 0, evening: 0 };
	for (const by of models) takePicture({ ...start, by, pixelRatio }).close();
}

export function takePicture({ by, yaw, pitch, height, strides, reach, evening, pixelRatio }: Shot) {
	const { group, move } = modelOf(by);
	group.rotation.y = -degToRad(yaw);
	group.position.y = height;
	move?.(strides, reach);
	// The higher something is, the softer its shadow.
	sun.shadow.radius = 5 + height / 12;

	camera.position.setFromSphericalCoords(DISTANCE, degToRad(pitch), 0);
	camera.rotation.x = degToRad(pitch - 90);

	setLight(evening);
	if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio);
	scene.add(group);
	renderer.render(scene, camera);
	scene.remove(group);

	return canvas.transferToImageBitmap();
}

function setLight(evening: number) {
	sun.intensity = lerp(1.9, 1.3, evening);
	scene.environmentIntensity = lerp(0.42, 0.3, evening);
	shadow.opacity = lerp(0.24, 0.4, evening);
	lightLamps(evening);

	mix(sun.color, '#ffffff', '#fff1e2');
	mix(shadow.color, '#2c2a26', '#0b1116');

	function mix(color: Color, byDay: string, inTheEvening: string) {
		color.set(byDay).lerp(new Color(inTheEvening), evening);
	}
}
