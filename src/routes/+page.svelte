<script>
	let { data, form } = $props();
	let tab = $state('login');

	$effect(() => {
		if (form?.tab) tab = form.tab;
		else if (data.disponibles.length === 0) tab = 'login';
	});

	const valores = $derived(form?.values ?? {});
</script>

<svelte:head>
	<title>Amigo Secreto</title>
</svelte:head>

<section class="portada">
	<div class="portada-texto">
		<p class="sello">2026</p>
		<h1 class="titulo">Amigo<br />Secreto</h1>
		<span class="filete" aria-hidden="true"></span>
		<p class="linea-inicio">Siete regalos, uno por persona.</p>
		<p class="presupuesto">$10 por regalo</p>
		<p class="progreso">{data.registrados} de {data.total} en el grupo</p>
	</div>

	<div class="tarjeta portada-caja">
		{#if tab === 'login'}
			<form class="formulario acceso" method="POST" action="?/login">
				<h2>Tu amigo secreto</h2>
				<p class="nota">Entra con tu usuario para verlo.</p>
				{#if form?.tab === 'login' && form?.error}
					<p class="aviso">{form.error}</p>
				{/if}
				<label>
					Usuario
					<input name="usuario" autocomplete="username" required value={form?.usuario ?? ''} />
				</label>
				<label>
					Contraseña
					<input name="password" type="password" autocomplete="current-password" required />
				</label>
				<button class="btn" type="submit">Entrar</button>
				{#if data.disponibles.length > 0}
					<p class="cambio">
						¿Primera vez?
						<button type="button" onclick={() => (tab = 'registro')}>Crear mi lugar</button>
					</p>
				{/if}
			</form>
		{:else}
			<form class="formulario" method="POST" action="?/registro">
				<h2>Tu lugar en el grupo</h2>
				<p class="nota">Tu amigo secreto va a leer esto. El regalo es de $10.</p>
				{#if form?.tab === 'registro' && form?.error}
					<p class="aviso">{form.error}</p>
				{/if}
				<div class="rejilla">
					<label>
						Tu nombre
						<select name="nombre" required value={valores.nombre ?? ''}>
							<option value="" disabled>Elige tu nombre</option>
							{#each data.disponibles as nombre}
								<option value={nombre}>{nombre}</option>
							{/each}
						</select>
					</label>
					<label>
						Usuario
						<input
							name="usuario"
							autocomplete="username"
							required
							minlength="3"
							maxlength="24"
							value={valores.usuario ?? ''}
						/>
					</label>
					<label class="ancho">
						Contraseña
						<input name="password" type="password" autocomplete="new-password" required minlength="6" />
					</label>
				</div>

				<div class="bloque-amigo">
					<h3>Para tu amigo secreto</h3>
					<div class="rejilla">
						<label>
							Talla de camisa
							<input name="talla_camisa" required maxlength="20" value={valores.talla_camisa ?? ''} placeholder="M" />
						</label>
						<label>
							Talla de pantalón
							<input name="talla_pantalon" required maxlength="20" value={valores.talla_pantalon ?? ''} placeholder="32" />
						</label>
						<label>
							Talla de calzado
							<input name="talla_calzado" required maxlength="20" value={valores.talla_calzado ?? ''} placeholder="38" />
						</label>
						<label>
							Color favorito
							<input name="color_favorito" required maxlength="40" value={valores.color_favorito ?? ''} />
						</label>
						<label class="ancho">
							Qué te gustaría recibir
							<textarea name="preferencias_regalo" required maxlength="500" placeholder="Algo dentro de $10">{valores.preferencias_regalo ?? ''}</textarea>
						</label>
						<label class="ancho">
							Qué prefieres evitar
							<textarea name="no_quiero" maxlength="500">{valores.no_quiero ?? ''}</textarea>
						</label>
					</div>
				</div>
				<button class="btn" type="submit">Unirme</button>
				<p class="cambio">
					¿Ya tienes usuario?
					<button type="button" onclick={() => (tab = 'login')}>Entrar</button>
				</p>
			</form>
		{/if}
	</div>
</section>
