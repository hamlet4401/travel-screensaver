import { z } from 'zod';
import { Position, Time } from './trip.ts';

export const Media = z.object({
	id: z.string(),
	type: z.enum(['photo', 'video']),
	url: z.url(),
	width: z.number(),
	height: z.number(),
	taken: Time,
	seconds: z.number().optional(),
	position: Position.optional()
});
export type Media = z.infer<typeof Media>;

export const Album = z.object({
	title: z.string(),
	media: z.array(Media)
});
export type Album = z.infer<typeof Album>;
