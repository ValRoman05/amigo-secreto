<script>
	let { data } = $props();
	const avance = Math.round((data.registrados / data.total) * 100);
</script>

<svelte:head>
	<title>Lobby · Amigo Secreto</title>
</svelte:head>

<section class="sala-marco">
	<header class="pagina-titulo">
		<p class="sello">Sala</p>
		<h1 class="titulo">El grupo</h1>
		<span class="filete" aria-hidden="true"></span>
		<p class="linea-sala">{data.registrados} de {data.total} listos</p>
	</header>

	<div class="avance">
		<p class="avance-numero">
			{data.registrados}<span>/{data.total}</span>
		</p>
		<div class="avance-pista" aria-hidden="true">
			<span style="width: {avance}%"></span>
		</div>
		{#if data.completo}
			<a class="btn" href="/ruleta">Girar la ruleta</a>
		{:else}
			<button class="btn" type="button" disabled>Girar la ruleta</button>
		{/if}
	</div>
</section>

<section class="sala" aria-label="Estado del grupo">
	{#each data.personas as persona}
		<article class="persona" class:pendiente={!persona.listo}>
			<span class="inicial" aria-hidden="true">{persona.nombre.slice(0, 1)}</span>
			<h2>{persona.nombre}</h2>
			<span class="estado">{persona.listo ? 'Listo' : 'Pendiente'}</span>
		</article>
	{/each}
</section>
