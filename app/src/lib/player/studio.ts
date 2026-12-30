/** Takes pictures of the models, the way the map is seen and in the same light. */
import {
	Color,
	DirectionalLight,
	HemisphereLight,
	MathUtils,
	Mesh,
	PCFShadowMap,
	PerspectiveCamera,
	PlaneGeometry,
	Scene,
	ShadowMaterial,
	WebGLRenderer
} from 'three';
import { ACCENT, modelOf, type Model } from './models.ts';
import { LIGHT } from './style.ts';

type Shot = {
	by: Model;
	/** Where the nose points, in degrees from the top of the screen. */
	yaw: number;
	/** How far the map is tilted, in degrees. */
	pitch: number;
	/** How high the model is above the map, in pixels. */
	height: number;
	/** From 0 by day to 1 in the evening. */
	evening: number;
	pixelRatio: number;
};

const { degToRad, lerp } = MathUtils;

/** The sides of a picture, in pixels, and how far a shadow can fall in it. */
export const SIZE = 640;
const SHADOW_REACH = 200;

/** From this far away, with so little in sight, everything looks as flat as the map does. */
const SIGHT = 6;
const DISTANCE = SIZE / 2 / Math.tan(degToRad(SIGHT / 2));

const canvas = new OffscreenCanvas(SIZE, SIZE);
const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;

const camera = new PerspectiveCamera(SIGHT, 1, DISTANCE - SIZE, DISTANCE + SIZE);

const [, around, above] = LIGHT;
const sun = new DirectionalLight();
sun.position.setFromSphericalCoords(SIZE, degToRad(above), degToRad(180 - around));
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.5;
Object.assign(sun.shadow.camera, {
	left: -SHADOW_REACH,
	right: SHADOW_REACH,
	top: SHADOW_REACH,
	bottom: -SHADOW_REACH,
	near: 0,
	far: 2 * SIZE
});
const sky = new HemisphereLight();
const shadow = new ShadowMaterial();
const floor = new Mesh(new PlaneGeometry(2 * SIZE, 2 * SIZE).rotateX(-Math.PI / 2), shadow);
floor.receiveShadow = true;

export function takePicture({ by, yaw, pitch, height, evening, pixelRatio }: Shot) {
	const model = modelOf(by);
	model.rotation.y = -degToRad(yaw);
	model.position.y = height;
	// The higher something is, the softer its shadow.
	sun.shadow.radius = 4 + height / 15;

	camera.position.setFromSphericalCoords(DISTANCE, degToRad(pitch), 0);
	camera.rotation.x = degToRad(pitch - 90);

	setLight(evening);
	if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio);
	renderer.render(new Scene().add(sun, sky, floor, model), camera);

	return canvas.transferToImageBitmap();
}

function setLight(evening: number) {
	sun.intensity = lerp(2.5, 2.2, evening);
	sky.intensity = lerp(1.35, 1.5, evening);
	shadow.opacity = lerp(0.3, 0.42, evening);

	mix(sun.color, '#ffffff', '#fff1e2');
	mix(sky.color, '#ffffff', '#c9d6e2');
	mix(sky.groundColor, '#b9b3a8', '#5b6166');
	mix(shadow.color, '#2c2a26', '#0b1116');
	mix(ACCENT.color, '#2138c8', '#5b78ff');

	function mix(color: Color, byDay: string, inTheEvening: string) {
		color.set(byDay).lerp(new Color(inTheEvening), evening);
	}
}
