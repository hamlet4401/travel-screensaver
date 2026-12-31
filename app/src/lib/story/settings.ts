import { z } from 'zod';

/** Enough for the camera to get there and look around. */
export const SHORTEST = 5;

/** A form gives them as text. */
const Seconds = z.coerce.number().min(SHORTEST);

/** How long things stay on the screen. A short video repeats until its time is up. */
export const Tempo = z.object({
	title: Seconds.default(10),
	day: Seconds.default(10),
	/** At most, because the further it is, the longer it takes. */
	travel: Seconds.default(40),
	photo: Seconds.default(12),
	video: Seconds.default(12)
});
export type Tempo = z.infer<typeof Tempo>;

export const Settings = z.object({
	locale: z.stringFormat('locale', /^[a-z]{2,3}(-[A-Za-z\d]+)*$/).default('nl-BE'),
	tempo: Tempo.prefault({}),
	/** The trips that do not play. */
	hidden: z.array(z.string()).default([])
});
export type Settings = z.infer<typeof Settings>;
