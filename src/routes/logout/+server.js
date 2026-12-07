import { redirect } from '@sveltejs/kit';
import { borrarSesion } from '$lib/server/auth';

/** @type {import('./$types').RequestHandler} */
export function POST({ cookies }) {
	borrarSesion(cookies);
	throw redirect(303, '/');
}
