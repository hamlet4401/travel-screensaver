import type { z } from 'zod';

/** What was filled in, after a check. */
export async function readForm<T extends z.ZodType>(request: Request, form: T) {
	return form.parse(Object.fromEntries(await request.formData()));
}
