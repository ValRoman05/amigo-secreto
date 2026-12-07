import { fail, redirect } from '@sveltejs/kit';
import db from '$lib/server/db';
import { GRUPO } from '$lib/server/grupo';
import { escribirSesion } from '$lib/server/auth';
import { registrarParticipante, verificarCredenciales } from '$lib/server/registro';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	if (locals.user) throw redirect(303, '/lobby');

	const filas = await db.todos('SELECT nombre FROM usuarios');
	const usados = new Set(filas.map((fila) => fila.nombre));

	return {
		disponibles: GRUPO.filter((nombre) => !usados.has(nombre)),
		registrados: usados.size,
		total: GRUPO.length
	};
}

/** @type {import('./$types').Actions} */
export const actions = {
	login: async ({ request, cookies }) => {
		const form = await request.formData();
		const usuario = String(form.get('usuario') ?? '').trim();
		const password = String(form.get('password') ?? '');
		const id = await verificarCredenciales(usuario, password);

		if (!id) {
			return fail(400, {
				tab: 'login',
				error: 'Usuario o contraseña incorrectos.',
				usuario
			});
		}

		escribirSesion(cookies, id);
		throw redirect(303, '/lobby');
	},

	registro: async ({ request, cookies }) => {
		const form = await request.formData();
		const resultado = await registrarParticipante(form);

		if (!resultado.ok) {
			return fail(400, {
				tab: 'registro',
				error: resultado.error,
				values: resultado.values
			});
		}

		escribirSesion(cookies, resultado.id);
		throw redirect(303, '/lobby');
	}
};
