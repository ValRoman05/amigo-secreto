import db from '$lib/server/db';
import { GRUPO } from '$lib/server/grupo';

/** @type {import('./$types').PageServerLoad} */
export async function load() {
	const filas = await db.todos('SELECT nombre FROM usuarios');
	const registrados = new Set(filas.map((fila) => fila.nombre));

	return {
		completo: registrados.size === GRUPO.length,
		registrados: registrados.size,
		total: GRUPO.length,
		personas: GRUPO.map((nombre) => ({
			nombre,
			listo: registrados.has(nombre)
		}))
	};
}
