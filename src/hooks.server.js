import { redirect } from '@sveltejs/kit';
import { usuarioDesdeCookies } from '$lib/server/auth';

const RUTAS_PRIVADAS = [/^\/lobby(?:\/|$)/, /^\/ruleta(?:\/|$)/, /^\/mi-amigo(?:\/|$)/, /^\/api\/girar(?:\/|$)/];

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
	event.locals.user = await usuarioDesdeCookies(event.cookies);

	const ruta = event.url.pathname;
	const esPrivada = RUTAS_PRIVADAS.some((patron) => patron.test(ruta));

	if (esPrivada && !event.locals.user) {
		if (ruta.startsWith('/api/')) {
			return new Response(JSON.stringify({ error: 'No autorizado' }), {
				status: 401,
				headers: { 'content-type': 'application/json' }
			});
		}
		throw redirect(303, '/');
	}

	return resolve(event);
}
