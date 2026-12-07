import { createHmac, timingSafeEqual } from 'node:crypto';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import db from './db.js';

const MAX_EDAD_MS = 7 * 24 * 60 * 60 * 1000;

function secreto() {
	const valor = env.SESSION_SECRET?.trim();
	if (!valor || valor.length < 32) {
		throw new Error('SESSION_SECRET debe existir en .env y tener al menos 32 caracteres');
	}
	return valor;
}

export function nombreCookie() {
	return env.COOKIE_NAME?.trim() || 'amigo_secreto_session';
}

function firmar(cuerpo) {
	return createHmac('sha256', secreto()).update(cuerpo).digest('base64url');
}

/** Firma `{ id, exp }` y devuelve `cuerpo.firma`. */
export function crearTokenSesion(usuarioId) {
	const cuerpo = Buffer.from(
		JSON.stringify({
			id: usuarioId,
			exp: Date.now() + MAX_EDAD_MS
		})
	).toString('base64url');

	return `${cuerpo}.${firmar(cuerpo)}`;
}

/** @param {string | undefined} token */
export function leerTokenSesion(token) {
	if (!token || !env.SESSION_SECRET) return null;

	const punto = token.lastIndexOf('.');
	if (punto <= 0) return null;

	const cuerpo = token.slice(0, punto);
	const firma = token.slice(punto + 1);
	if (!cuerpo || !firma) return null;

	let esperada;
	try {
		esperada = firmar(cuerpo);
	} catch {
		return null;
	}

	const firmaBuf = Buffer.from(firma);
	const esperadaBuf = Buffer.from(esperada);
	if (firmaBuf.length !== esperadaBuf.length || !timingSafeEqual(firmaBuf, esperadaBuf)) {
		return null;
	}

	try {
		const datos = JSON.parse(Buffer.from(cuerpo, 'base64url').toString('utf8'));
		if (!datos || typeof datos.id !== 'number' || typeof datos.exp !== 'number') return null;
		if (datos.exp < Date.now()) return null;
		return datos;
	} catch {
		return null;
	}
}

/** @param {import('@sveltejs/kit').Cookies} cookies */
export function escribirSesion(cookies, usuarioId) {
	cookies.set(nombreCookie(), crearTokenSesion(usuarioId), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: !dev,
		maxAge: Math.floor(MAX_EDAD_MS / 1000)
	});
}

/** @param {import('@sveltejs/kit').Cookies} cookies */
export function borrarSesion(cookies) {
	cookies.delete(nombreCookie(), { path: '/' });
}

/**
 * Valida la cookie y carga el usuario fresco desde Postgres.
 * @param {import('@sveltejs/kit').Cookies} cookies
 */
export async function usuarioDesdeCookies(cookies) {
	const datos = leerTokenSesion(cookies.get(nombreCookie()));
	if (!datos) return null;

	const usuario = await db.uno(
		`SELECT id, nombre, usuario, ya_giro, amigo_asignado_id
		 FROM usuarios
		 WHERE id = ?`,
		[datos.id]
	);

	return usuario ?? null;
}
