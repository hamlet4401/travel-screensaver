import type { HandleClientError, HandleServerError } from '@sveltejs/kit/hooks';

/** What the code explains itself passes, everything else gets a plain sentence. */
export const explain: HandleServerError & HandleClientError = ({ kind, error }) => {
	if (kind === 'app') return;
	if (kind === 'framework' && error.status === 404) return { message: 'Deze pagina bestaat niet.' };

	console.error(error);
	return { message: 'Er ging iets mis. Probeer het opnieuw.' };
};
