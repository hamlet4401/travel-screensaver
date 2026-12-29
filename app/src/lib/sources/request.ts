import { error } from '@sveltejs/kit';

const TOO_MANY_REQUESTS = 429;
const SERVER_ERROR = 500;

/** Asks a website something. When it does not answer, the message says which one it was. */
export async function request(website: string, url: string, options?: RequestInit) {
	const response = await fetch(url, options).catch(console.error);
	if (!response || response.status === TOO_MANY_REQUESTS || response.status >= SERVER_ERROR) {
		error(502, `${website} antwoordt niet. Probeer het later opnieuw.`);
	}
	return response;
}
