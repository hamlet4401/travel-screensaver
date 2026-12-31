import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod';

export const variables = defineEnvVars({
	DATA_FOLDER: {
		description: 'Where the trips, the albums, the videos and the settings are kept',
		schema: z.string().default('data')
	},
	MANAGED_FROM: {
		description: 'The addresses from where the trips can be managed, with commas in between',
		schema: z
			.string()
			.default('127.0.0.1,::1')
			.transform((addresses) => addresses.split(','))
	}
});
