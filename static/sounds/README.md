# Sonidos de la ruleta

Coloca estos archivos en esta carpeta (`static/sounds/`):

| Archivo | Cuándo suena | Sugerencia |
| --- | --- | --- |
| `spin.mp3` | Al pulsar **Girar**, mientras la ruleta da vueltas | Cascabeles o una melodía corta de ruleta |
| `reveal.mp3` | Cuando la ruleta se detiene y se abre el modal | Fanfarria navideña breve |

Rutas públicas:

- `/sounds/spin.mp3`
- `/sounds/reveal.mp3`

La aplicación intenta reproducirlos después del clic (para respetar la política de audio del navegador). Si los `.mp3` todavía no están, o el navegador bloquea el audio, la ruleta sigue funcionando y no muestra ningún error.
