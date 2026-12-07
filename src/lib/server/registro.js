import bcrypt from 'bcryptjs';
import db from './db.js';
import { esNombreDelGrupo } from './grupo.js';
import { ejecutarSorteo, vincularPareja } from './sorteo.js';

const USUARIO_RE = /^[a-zA-Z0-9._-]{3,24}$/;

function limpiar(valor, max) {
	return String(valor ?? '').trim().slice(0, max);
}

/** @param {FormData} form */
export function leerCarta(form) {
	const values = {
		talla_camisa: limpiar(form.get('talla_camisa'), 20),
		talla_pantalon: limpiar(form.get('talla_pantalon'), 20),
		talla_calzado: limpiar(form.get('talla_calzado'), 20),
		color_favorito: limpiar(form.get('color_favorito'), 40),
		preferencias_regalo: limpiar(form.get('preferencias_regalo'), 500),
		no_quiero: limpiar(form.get('no_quiero'), 500)
	};

	if (!values.talla_camisa || !values.talla_pantalon || !values.talla_calzado) {
		return { ok: false, error: 'Completa las tres tallas para tu amigo secreto.', values };
	}
	if (!values.color_favorito) {
		return { ok: false, error: 'Dile a tu amigo secreto tu color favorito.', values };
	}
	if (!values.preferencias_regalo) {
		return {
			ok: false,
			error: 'Escribe al menos una idea dentro de los $10.',
			values
		};
	}

	return { ok: true, values };
}

/**
 * @param {FormData} form
 * @returns {{ ok: true, id: number } | { ok: false, error: string, values: Record<string, string> }}
 */
export async function registrarParticipante(form) {
	const carta = leerCarta(form);
	const values = {
		nombre: limpiar(form.get('nombre'), 40),
		usuario: limpiar(form.get('usuario'), 24),
		...carta.values
	};
	const password = String(form.get('password') ?? '');

	if (!esNombreDelGrupo(values.nombre)) {
		return { ok: false, error: 'Elige uno de los nombres del grupo.', values };
	}
	if (!USUARIO_RE.test(values.usuario)) {
		return {
			ok: false,
			error: 'El usuario debe tener 3 a 24 caracteres: letras, números, punto, guion o guion bajo.',
			values
		};
	}
	if (password.length < 6 || password.length > 72) {
		return { ok: false, error: 'La contraseña debe tener entre 6 y 72 caracteres.', values };
	}
	if (!carta.ok) {
		return { ok: false, error: carta.error, values };
	}

	const ocupado = await db.uno('SELECT id FROM usuarios WHERE nombre = ?', [values.nombre]);
	if (ocupado) {
		return { ok: false, error: `${values.nombre} ya está en el grupo.`, values };
	}

	const usuarioTomado = await db.uno('SELECT id FROM usuarios WHERE usuario = ?', [values.usuario]);
	if (usuarioTomado) {
		return { ok: false, error: 'Ese nombre de usuario ya está en uso.', values };
	}

	const passwordHash = bcrypt.hashSync(password, 10);

	try {
		const id = await db.transaccion(async () => {
			const resultado = await db.uno(
				`INSERT INTO usuarios (
					nombre, usuario, password_hash,
					talla_camisa, talla_pantalon, talla_calzado,
					color_favorito, preferencias_regalo, no_quiero
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
				RETURNING id`,
				[
					values.nombre,
					values.usuario,
					passwordHash,
					values.talla_camisa,
					values.talla_pantalon,
					values.talla_calzado,
					values.color_favorito,
					values.preferencias_regalo,
					values.no_quiero
				]
			);
			await vincularPareja(values.nombre);
			const total = await db.uno('SELECT COUNT(*) AS n FROM usuarios');
			if (Number(total.n) === 7) await ejecutarSorteo();
			return Number(resultado.id);
		});
		return { ok: true, id };
	} catch (error) {
		if (error?.code === '23505') {
			return { ok: false, error: 'Ese nombre o usuario ya fue registrado.', values };
		}
		throw error;
	}
}

/**
 * @param {string} usuario
 * @param {string} password
 */
export async function verificarCredenciales(usuario, password) {
	const fila = await db.uno('SELECT id, password_hash FROM usuarios WHERE usuario = ?', [
		usuario.trim()
	]);

	if (!fila) return null;
	if (!bcrypt.compareSync(password, fila.password_hash)) return null;
	return fila.id;
}
