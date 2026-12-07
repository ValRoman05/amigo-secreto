/** @type {import('./$types').LayoutServerLoad} */
export function load({ locals }) {
	const usuario = locals.user;
	return {
		usuario: usuario
			? {
					id: usuario.id,
					nombre: usuario.nombre,
					usuario: usuario.usuario,
					ya_giro: Boolean(usuario.ya_giro)
				}
			: null
	};
}
