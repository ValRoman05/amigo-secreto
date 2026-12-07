<script>
	import '$lib/styles/theme.css';
	import '$lib/styles/snow.css';

	let { data, children } = $props();

	const luces = ['#d00000', '#d4af37', '#f4f7f5', '#9d0b16', '#d00000', '#f4f7f5', '#d4af37', '#9d0b16'];
	const bombillas = Array.from({ length: 18 }, (_, i) => luces[i % luces.length]);
	const copos = Array.from({ length: 16 }, (_, i) => ({
		left: `${(i * 37) % 100}%`,
		delay: `${(i % 8) * 1.1}s`,
		duration: `${14 + (i % 6) * 2}s`,
		size: `${0.85 + (i % 4) * 0.28}rem`,
		drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 7)}px`,
		symbol: '❄'
	}));
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="guirnalda" aria-hidden="true">
	{#each bombillas as luz, i}
		<span class="bombilla" style="--luz: {luz}; animation-delay: {i * 0.12}s"></span>
	{/each}
</div>

<div class="nieve" aria-hidden="true">
	{#each copos as copo}
		<span
			class="copo"
			style="left: {copo.left}; animation-delay: {copo.delay}; animation-duration: {copo.duration}; font-size: {copo.size}; --deriva: {copo.drift}"
		>{copo.symbol}</span>
	{/each}
</div>

<div class="app">
	<header class="nav">
		<a class="marca" href={data.usuario ? '/lobby' : '/'}>
			<span>Navidad 2026</span>
			<strong>Amigo Secreto</strong>
		</a>
		{#if data.usuario}
			<div class="nav-acciones">
				<span class="saludo">Hola, {data.usuario.nombre}</span>
				<a class="btn btn-fantasma" href="/lobby">Lobby</a>
				<a class="btn btn-fantasma" href="/ruleta">Ruleta</a>
				<a class="btn btn-fantasma" href="/mi-amigo">Mi amigo</a>
				<form method="POST" action="/logout">
					<button class="btn btn-fantasma" type="submit">Salir</button>
				</form>
			</div>
		{/if}
	</header>
	<main>
		{@render children()}
	</main>
</div>
