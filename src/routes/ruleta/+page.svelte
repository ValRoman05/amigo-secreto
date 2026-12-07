<script>
	import { reproducirSonido } from '$lib/sonido';

	let { data } = $props();

	const colores = ['#d00000', '#0a3d1a', '#d4af37', '#8b0000', '#146b32', '#f3e6c4', '#1d4d32'];
	const slice = $derived(360 / data.nombres.length);
	const rebanadas = $derived(
		data.nombres.map((nombre, i) => ({
			nombre,
			color: colores[i],
			oscuro: i === 2 || i === 5,
			bocaAbajo: i >= 3 && i <= 5,
			propio: nombre === data.usuario?.nombre
		}))
	);
	const confeti = Array.from({ length: 28 }, (_, i) => ({
		left: `${(i * 17) % 100}%`,
		delay: `${(i % 8) * 0.08}s`,
		color: colores[i % colores.length],
		width: `${7 + (i % 4) * 3}px`
	}));

	let rueda = $state(null);
	let rotacion = $state(0);
	let girando = $state(false);
	let error = $state('');
	let resultado = $state(null);
	let modal = $state(false);

	const fondo = $derived(
		`conic-gradient(from ${-slice / 2}deg, ${data.nombres
			.map((_, i) => `${colores[i]} ${(i * slice).toFixed(3)}deg ${((i + 1) * slice).toFixed(3)}deg`)
			.join(', ')})`
	);

	function movimientoReducido() {
		return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	function esperarGiro() {
		return new Promise((resolve) => {
			const nodo = rueda;
			if (!nodo) {
				resolve();
				return;
			}
			const timer = window.setTimeout(resolve, 5400);
			const alTerminar = (evento) => {
				if (evento.propertyName !== 'transform') return;
				window.clearTimeout(timer);
				nodo.removeEventListener('transitionend', alTerminar);
				resolve();
			};
			nodo.addEventListener('transitionend', alTerminar);
		});
	}

	async function girar() {
		if (girando || !data.completo) return;
		girando = true;
		error = '';
		modal = false;
		reproducirSonido('/sounds/spin.mp3');

		try {
			const respuesta = await fetch('/api/girar', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: '{}'
			});
			const cuerpo = await respuesta.json();
			if (!respuesta.ok) {
				error = cuerpo.error || 'No se pudo revelar el amigo secreto.';
				girando = false;
				return;
			}

			const actual = ((rotacion % 360) + 360) % 360;
			const destino = (360 - cuerpo.segmentIndex * slice) % 360;
			let delta = destino - actual;
			if (delta <= 0) delta += 360;
			rotacion += 360 * 6 + delta;

			if (movimientoReducido()) {
				resultado = cuerpo;
				modal = true;
				girando = false;
				reproducirSonido('/sounds/reveal.mp3');
				return;
			}

			await esperarGiro();
			resultado = cuerpo;
			modal = true;
			girando = false;
			reproducirSonido('/sounds/reveal.mp3');
		} catch {
			error = 'No se pudo conectar con el servidor.';
			girando = false;
		}
	}
</script>

<svelte:head>
	<title>Ruleta · Amigo Secreto</title>
</svelte:head>

<div class="ruleta-cuerpo">
	<div class="ruleta-columna">
		<header class="pagina-titulo">
			<p class="sello">Tu turno</p>
			<h1 class="titulo">La ruleta</h1>
			<span class="filete" aria-hidden="true"></span>
		</header>

		<section class="tarjeta ruleta-escenario">
			{#if !data.completo}
				<p class="aviso">Falta gente. La ruleta espera a que estén los 7.</p>
				<a class="btn" href="/lobby">Volver al lobby</a>
			{:else if data.yaGiro && !resultado}
				<p class="aviso ok">Ya habías girado. Puedes ver la ficha o repetir la animación.</p>
				<a class="btn" href="/mi-amigo">Ver mi amigo secreto</a>
			{/if}

			<div class="rueda-marco">
				<div class="puntero" aria-hidden="true"></div>
				<div
					class="rueda"
					bind:this={rueda}
					style="--rebanada: {slice}deg; background: {fondo}; transform: rotate({rotacion}deg); transition: transform 5s cubic-bezier(0.12, 0.65, 0.05, 1)"
					aria-hidden="true"
				>
					{#each rebanadas as rebanada, i}
						<div class="nombre-segmento" style="transform: rotate({i * slice}deg)">
							<span class:oscuro={rebanada.oscuro} class:boca-abajo={rebanada.bocaAbajo}>{rebanada.nombre}</span>
						</div>
					{/each}
				</div>
				<div class="centro" aria-hidden="true"><span>★</span></div>
			</div>

			{#if error}
				<p class="aviso">{error}</p>
			{/if}

			<button class="btn ruleta-boton" type="button" disabled={!data.completo || girando} onclick={girar}>
				{girando ? 'Girando…' : data.yaGiro ? 'Girar de nuevo' : 'Girar'}
			</button>
		</section>
	</div>

	<aside class="ruleta-lado">
		<article class="tarjeta ruleta-quien">
			<p class="eyebrow">Quién gira</p>
			<h2>{data.usuario?.nombre}</h2>
			<p class="nota">El puntero se detiene en tu amigo secreto.</p>
			<p class="presupuesto">$10 por regalo</p>
		</article>

		<article class="tarjeta ruleta-lista">
			<h2>En la ruleta</h2>
			<ul>
				{#each rebanadas as rebanada}
					<li class:propio={rebanada.propio}>
						<span class="muestra" style="background: {rebanada.color}"></span>
						{rebanada.nombre}
						{#if rebanada.propio}
							<em>Tú</em>
						{/if}
					</li>
				{/each}
			</ul>
		</article>
	</aside>
</div>

{#if modal && resultado}
	<div class="modal-fondo" role="presentation" onclick={() => (modal = false)}>
		{#each confeti as pieza}
			<span
				class="confeti"
				style="left: {pieza.left}; background: {pieza.color}; width: {pieza.width}; animation-delay: {pieza.delay}"
			></span>
		{/each}
		<div
			class="tarjeta modal"
			role="dialog"
			aria-modal="true"
			aria-labelledby="revelacion"
			onclick={(evento) => evento.stopPropagation()}
		>
			<button class="cerrar" type="button" aria-label="Cerrar" onclick={() => (modal = false)}>×</button>
			<p class="eyebrow">Tu amigo secreto</p>
			<h2 id="revelacion" class="nombre-amigo">{resultado.nombre}</h2>
			<p class="presupuesto">Presupuesto ${resultado.presupuesto} USD</p>
			<dl class="datos">
				<div>
					<dt>Camisa</dt>
					<dd>{resultado.talla_camisa}</dd>
				</div>
				<div>
					<dt>Pantalón</dt>
					<dd>{resultado.talla_pantalon}</dd>
				</div>
				<div>
					<dt>Calzado</dt>
					<dd>{resultado.talla_calzado}</dd>
				</div>
				<div>
					<dt>Color favorito</dt>
					<dd>{resultado.color_favorito}</dd>
				</div>
			</dl>
			<div class="deseos">
				<article>
					<h3>Le haría ilusión</h3>
					<p>{resultado.preferencias_regalo}</p>
				</article>
				<article>
					<h3>Mejor evita</h3>
					<p>{resultado.no_quiero || 'No dejó nada en la lista de evitar.'}</p>
				</article>
			</div>
			<p style="margin-top: 1rem">
				<a class="btn" href="/mi-amigo">Guardar esta ficha</a>
			</p>
		</div>
	</div>
{/if}
