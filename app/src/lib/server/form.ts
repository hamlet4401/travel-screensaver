import { error } from '@sveltejs/kit';
import type { z } from 'zod';

/** What was filled in, after a check. */
export async function readForm<T extends z.ZodType>(request: Request, form: T) {
	const { data, success } = form.safeParse(Object.fromEntries(await request.formData()));
	if (!success) error(400, 'Niet alles is goed ingevuld.');

	return data;
}
