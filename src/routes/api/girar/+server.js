import { json } from '@sveltejs/kit';
import db from '$lib/server/db';
import { GRUPO, PRESUPUESTO_USD } from '$lib/server/grupo';
import { ejecutarSorteo } from '$lib/server/sorteo';

/** @type {import('./$types').RequestHandler} */
export async function POST({ locals, request, url }) {
	if (!locals.user) {
		return json({ error: 'No autorizado' }, { status: 401 });
	}

	const origen = request.headers.get('origin');
	if (origen && origen !== url.origin) {
		return json({ error: 'Origen no permitido' }, { status: 403 });
	}

	const totalFila = await db.uno('SELECT COUNT(*) AS n FROM usuarios');
	if (Number(totalFila.n) < 7) {
		return json({ error: 'Aún no están registradas las 7 personas.' }, { status: 403 });
	}

	let yo = await db.uno('SELECT id, amigo_asignado_id FROM usuarios WHERE id = ?', [locals.user.id]);

	if (!yo?.amigo_asignado_id) {
		await ejecutarSorteo();
		yo = await db.uno('SELECT id, amigo_asignado_id FROM usuarios WHERE id = ?', [locals.user.id]);
	}

	if (!yo?.amigo_asignado_id) {
		return json({ error: 'El sorteo todavía no tiene una asignación.' }, { status: 500 });
	}

	await db.ejecutar('UPDATE usuarios SET ya_giro = 1 WHERE id = ?', [yo.id]);

	const amigo = await db.uno(
		`SELECT id, nombre, talla_camisa, talla_pantalon, talla_calzado,
		        color_favorito, preferencias_regalo, no_quiero
		 FROM usuarios WHERE id = ?`,
		[yo.amigo_asignado_id]
	);

	if (!amigo) {
		return json({ error: 'No se encontró al amigo asignado.' }, { status: 500 });
	}

	const segmentIndex = GRUPO.indexOf(amigo.nombre);
	if (segmentIndex < 0) {
		return json({ error: 'El amigo asignado no pertenece al grupo.' }, { status: 500 });
	}

	return json({
		amigo_asignado_id: amigo.id,
		segmentIndex,
		nombre: amigo.nombre,
		talla_camisa: amigo.talla_camisa,
		talla_pantalon: amigo.talla_pantalon,
		talla_calzado: amigo.talla_calzado,
		color_favorito: amigo.color_favorito,
		preferencias_regalo: amigo.preferencias_regalo,
		no_quiero: amigo.no_quiero,
		presupuesto: PRESUPUESTO_USD
	});
}
