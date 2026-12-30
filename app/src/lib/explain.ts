import { isHttpError } from '@sveltejs/kit';
import type { HandleClientError, HandleServerError } from '@sveltejs/kit/hooks';

export const explain: HandleServerError & HandleClientError = ({ kind, error }) => {
	if (kind === 'app') return;
	if (kind === 'framework' && error.status === 404) return { message: 'Deze pagina bestaat niet.' };

	return { message: problemOf(error) };
};

/** What the code explains itself passes, everything else gets a plain sentence. */
export function problemOf(cause: unknown) {
	if (isHttpError(cause)) return cause.body.message;

	console.error(cause);
	return 'Er ging iets mis. Probeer het opnieuw.';
}
