import { esAsignacionValida, generarAsignacion } from '../src/lib/server/sorteo.js';

const usuarios = [
	{ id: 1, pareja_id: 2, nombre: 'Valentina' },
	{ id: 2, pareja_id: 1, nombre: 'Leonel' },
	{ id: 3, pareja_id: 4, nombre: 'Victoria' },
	{ id: 4, pareja_id: 3, nombre: 'Cristhian' },
	{ id: 5, pareja_id: 6, nombre: 'Valeria' },
	{ id: 6, pareja_id: 5, nombre: 'Rober' },
	{ id: 7, pareja_id: null, nombre: 'Rigoberto' }
];

const recibidos = new Map(usuarios.map((usuario) => [usuario.id, 0]));

for (let i = 0; i < 400; i += 1) {
	const asignados = generarAsignacion(usuarios);
	if (!esAsignacionValida(usuarios, asignados)) {
		console.error('Asignación inválida', asignados);
		process.exit(1);
	}
	usuarios.forEach((usuario, indice) => {
		if (usuario.id === asignados[indice] || usuario.pareja_id === asignados[indice]) {
			console.error('Se asignó a sí mismo o a su pareja', usuario, asignados[indice]);
			process.exit(1);
		}
		recibidos.set(asignados[indice], (recibidos.get(asignados[indice]) ?? 0) + 1);
	});
}

const todosReciben = [...recibidos.values()].every((veces) => veces > 0);
if (!todosReciben) {
	console.error('Alguna persona nunca recibió regalo en las pruebas');
	process.exit(1);
}

console.log('400 asignaciones válidas: sin auto-regalo, sin parejas, un regalo por persona.');
