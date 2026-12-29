import { z } from 'zod';

/** Enough for the camera to get there and look around. */
export const SHORTEST = 5;

/** A form gives them as text. */
const Seconds = z.coerce.number().min(SHORTEST);

/** How long things stay on the screen. A short video repeats until its time is up. */
export const Pace = z.object({
	title: Seconds.default(30),
	day: Seconds.default(30),
	flight: Seconds.default(120),
	ride: Seconds.default(60),
	walk: Seconds.default(30),
	photo: Seconds.default(45),
	video: Seconds.default(20)
});
export type Pace = z.infer<typeof Pace>;

export const Settings = z.object({
	locale: z.stringFormat('locale', /^[a-z]{2,3}(-[A-Za-z\d]+)*$/).default('nl-BE'),
	pace: Pace.prefault({}),
	/** The trips that do not play. */
	hidden: z.array(z.string()).default([])
});
export type Settings = z.infer<typeof Settings>;
