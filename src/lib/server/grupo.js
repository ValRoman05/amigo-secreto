/** Nombres fijos del grupo, en el orden de los segmentos de la ruleta. */
export const GRUPO = [
	'Valentina',
	'Leonel',
	'Victoria',
	'Cristhian',
	'Valeria',
	'Rober',
	'Rigoberto'
];

/** Pareja de cada persona. Rigoberto no tiene pareja en el grupo. */
export const PAREJAS = {
	Valentina: 'Leonel',
	Leonel: 'Valentina',
	Victoria: 'Cristhian',
	Cristhian: 'Victoria',
	Valeria: 'Rober',
	Rober: 'Valeria',
	Rigoberto: null
};

export const PRESUPUESTO_USD = 10;

export function esNombreDelGrupo(nombre) {
	return Object.prototype.hasOwnProperty.call(PAREJAS, nombre);
}
