/**
 * Reproduce un mp3 de /static/sounds si el navegador lo permite.
 * No lanza si el archivo todavía no existe o si la política de audio lo bloquea.
 * @param {string} src
 */
export function reproducirSonido(src) {
	if (typeof Audio === 'undefined') return;

	try {
		const audio = new Audio(src);
		audio.preload = 'auto';
		const intento = audio.play();
		if (intento && typeof intento.catch === 'function') {
			intento.catch(() => {});
		}
	} catch {
		// Archivo ausente o reproducción rechazada: la ruleta sigue igual.
	}
}
