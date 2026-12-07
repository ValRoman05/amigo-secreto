import db from './db.js';
import { PAREJAS } from './grupo.js';

const MAX_INTENTOS = 2000;

/**
 * Fisher-Yates. Devuelve una copia barajada; no muta la lista original.
 * @param {number[]} lista
 */
export function barajar(lista) {
	const copia = [...lista];
	for (let i = copia.length - 1; i > 0; i -= 1) {
		const j = Math.floor(Math.random() * (i + 1));
		[copia[i], copia[j]] = [copia[j], copia[i]];
	}
	return copia;
}

/**
 * La posición i de `asignados` es el id que recibe `usuarios[i]`.
 * Es una permutación: cada persona da un regalo y recibe exactamente uno.
 * @param {{ id: number, pareja_id: number | null }[]} usuarios
 * @param {number[]} asignados
 */
export function esAsignacionValida(usuarios, asignados) {
	if (asignados.length !== usuarios.length) return false;

	const unicos = new Set(asignados);
	if (unicos.size !== usuarios.length) return false;

	const ids = new Set(usuarios.map((usuario) => usuario.id));
	for (const id of asignados) {
		if (!ids.has(id)) return false;
	}

	return usuarios.every((usuario, indice) => {
		const asignado = asignados[indice];
		if (usuario.id === asignado) return false;
		if (usuario.pareja_id != null && usuario.pareja_id === asignado) return false;
		return true;
	});
}

/**
 * Mezcla hasta encontrar una asignación sin auto-regalos ni parejas.
 * @param {{ id: number, pareja_id: number | null }[]} usuarios
 * @returns {number[]}
 */
export function generarAsignacion(usuarios) {
	const ids = usuarios.map((usuario) => usuario.id);

	for (let intento = 0; intento < MAX_INTENTOS; intento += 1) {
		const mezcla = barajar(ids);
		if (esAsignacionValida(usuarios, mezcla)) return mezcla;
	}

	throw new Error('No se encontró una asignación válida para el amigo secreto');
}

/**
 * Escribe pareja_id en ambos lados cuando los dos perfiles ya existen.
 * @param {string} nombre
 */
export async function vincularPareja(nombre) {
	const nombrePareja = PAREJAS[nombre];
	if (!nombrePareja) return;

	const persona = await db.uno('SELECT id FROM usuarios WHERE nombre = ?', [nombre]);
	const pareja = await db.uno('SELECT id FROM usuarios WHERE nombre = ?', [nombrePareja]);
	if (!persona || !pareja) return;

	await db.ejecutar('UPDATE usuarios SET pareja_id = ? WHERE id = ?', [pareja.id, persona.id]);
	await db.ejecutar('UPDATE usuarios SET pareja_id = ? WHERE id = ?', [persona.id, pareja.id]);
}

/**
 * Corre el sorteo cuando ya están los 7 perfiles y todavía no hay asignación.
 * Si ya existe, no la cambia.
 */
async function vincularParejasRegistradas() {
	for (const nombre of Object.keys(PAREJAS)) {
		await vincularPareja(nombre);
	}
}

export async function ejecutarSorteo() {
	await vincularParejasRegistradas();

	const usuarios = await db.todos(
		'SELECT id, nombre, pareja_id, amigo_asignado_id FROM usuarios ORDER BY id'
	);

	if (usuarios.length !== 7) {
		return { ok: false, motivo: 'incompleto' };
	}

	if (usuarios.every((usuario) => usuario.amigo_asignado_id)) {
		return { ok: true, yaExistia: true };
	}

	const asignados = generarAsignacion(usuarios);

	await db.transaccion(async () => {
		for (let indice = 0; indice < usuarios.length; indice += 1) {
			await db.ejecutar('UPDATE usuarios SET amigo_asignado_id = ? WHERE id = ?', [
				asignados[indice],
				usuarios[indice].id
			]);
		}
	});

	return { ok: true, yaExistia: false };
}
