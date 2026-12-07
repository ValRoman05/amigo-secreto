import db from '$lib/server/db';
import { GRUPO } from '$lib/server/grupo';

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const totalFila = await db.uno('SELECT COUNT(*) AS n FROM usuarios');
	const total = Number(totalFila.n);
	const yo = await db.uno('SELECT ya_giro FROM usuarios WHERE id = ?', [locals.user.id]);

	return {
		completo: total === GRUPO.length,
		yaGiro: Boolean(yo?.ya_giro),
		nombres: GRUPO
	};
}
