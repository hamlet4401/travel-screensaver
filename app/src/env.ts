import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod';

export const variables = defineEnvVars({
	DATA_FOLDER: {
		description: 'Where the trips, the albums and the settings are kept',
		schema: z.string().default('data')
	}
});
