<script>
	let { data, form } = $props();
	const carta = $derived({ ...data.carta, ...(form?.values ?? {}) });
</script>

<svelte:head>
	<title>Mi amigo · Amigo Secreto</title>
</svelte:head>

<section class="ficha">
	<div>
		{#if data.amigo}
			<article class="tarjeta" style="padding: 1.4rem">
				<p class="eyebrow">Le regalas a</p>
				<h1 class="nombre-amigo">{data.amigo.nombre}</h1>
				<p class="presupuesto">Presupuesto ${data.presupuesto} USD</p>
				<dl class="datos">
					<div>
						<dt>Camisa</dt>
						<dd>{data.amigo.talla_camisa}</dd>
					</div>
					<div>
						<dt>Pantalón</dt>
						<dd>{data.amigo.talla_pantalon}</dd>
					</div>
					<div>
						<dt>Calzado</dt>
						<dd>{data.amigo.talla_calzado}</dd>
					</div>
					<div>
						<dt>Color favorito</dt>
						<dd>{data.amigo.color_favorito}</dd>
					</div>
				</dl>
				<div class="deseos">
					<article>
						<h2 style="font-size: 1.2rem">Le haría ilusión</h2>
						<p>{data.amigo.preferencias_regalo}</p>
					</article>
					<article>
						<h2 style="font-size: 1.2rem">Mejor evita</h2>
						<p>{data.amigo.no_quiero || 'No dejó nada en la lista de evitar.'}</p>
					</article>
				</div>
			</article>
		{:else}
			<article class="tarjeta" style="padding: 1.4rem">
				<p class="eyebrow">Tu amigo</p>
				<h1 class="titulo" style="font-size: 2.2rem; color: var(--rubi)">Todavía no lo ves</h1>
				<p>Gira la ruleta y aquí queda tu amigo secreto.</p>
				<p><a class="btn" href="/ruleta">Ir a la ruleta</a></p>
			</article>
		{/if}
	</div>

	<form class="tarjeta formulario" method="POST">
		<h2>Para tu amigo secreto</h2>
		<p class="nota">Puedes cambiar tallas y deseos. El regalo sigue siendo de $10.</p>
		{#if form?.error}
			<p class="aviso">{form.error}</p>
		{:else if form?.guardado}
			<p class="aviso ok">Listo. Tu amigo secreto verá estos datos.</p>
		{/if}
		<label>
			Talla de camisa
			<input name="talla_camisa" required maxlength="20" value={carta.talla_camisa} />
		</label>
		<label>
			Talla de pantalón
			<input name="talla_pantalon" required maxlength="20" value={carta.talla_pantalon} />
		</label>
		<label>
			Talla de calzado
			<input name="talla_calzado" required maxlength="20" value={carta.talla_calzado} />
		</label>
		<label>
			Color favorito
			<input name="color_favorito" required maxlength="40" value={carta.color_favorito} />
		</label>
		<label>
			Ideas de regalo
			<textarea name="preferencias_regalo" required maxlength="500">{carta.preferencias_regalo}</textarea>
		</label>
		<label>
			Lo que no quieres
			<textarea name="no_quiero" maxlength="500">{carta.no_quiero}</textarea>
		</label>
		<button class="btn" type="submit">Guardar cambios</button>
	</form>
</section>
