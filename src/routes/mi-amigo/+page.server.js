import { fail } from '@sveltejs/kit';
import db from '$lib/server/db';
import { PRESUPUESTO_USD } from '$lib/server/grupo';
import { leerCarta } from '$lib/server/registro';

const CARTA = `
	SELECT nombre, talla_camisa, talla_pantalon, talla_calzado,
	       color_favorito, preferencias_regalo, no_quiero,
	       ya_giro, amigo_asignado_id
	FROM usuarios
	WHERE id = ?
`;

/** @type {import('./$types').PageServerLoad} */
export async function load({ locals }) {
	const yo = await db.uno(CARTA, [locals.user.id]);
	let amigo = null;

	if (yo?.ya_giro && yo.amigo_asignado_id) {
		amigo = await db.uno(
			`SELECT nombre, talla_camisa, talla_pantalon, talla_calzado,
			        color_favorito, preferencias_regalo, no_quiero
			 FROM usuarios WHERE id = ?`,
			[yo.amigo_asignado_id]
		);
	}

	return {
		presupuesto: PRESUPUESTO_USD,
		yaGiro: Boolean(yo?.ya_giro),
		carta: {
			talla_camisa: yo.talla_camisa,
			talla_pantalon: yo.talla_pantalon,
			talla_calzado: yo.talla_calzado,
			color_favorito: yo.color_favorito,
			preferencias_regalo: yo.preferencias_regalo,
			no_quiero: yo.no_quiero
		},
		amigo
	};
}

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request, locals }) => {
		const form = await request.formData();
		const carta = leerCarta(form);
		if (!carta.ok) return fail(400, { error: carta.error, values: carta.values });

		await db.ejecutar(
			`UPDATE usuarios
			 SET talla_camisa = ?, talla_pantalon = ?, talla_calzado = ?,
			     color_favorito = ?, preferencias_regalo = ?, no_quiero = ?
			 WHERE id = ?`,
			[
				carta.values.talla_camisa,
				carta.values.talla_pantalon,
				carta.values.talla_calzado,
				carta.values.color_favorito,
				carta.values.preferencias_regalo,
				carta.values.no_quiero,
				locals.user.id
			]
		);

		return { guardado: true };
	}
};
