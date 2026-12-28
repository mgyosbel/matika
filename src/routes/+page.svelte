<script lang="ts">
	import { base } from '$app/paths';
	import { unitS6 } from '$lib/content/s6';
	import { unitS7a } from '$lib/content/s7a';

	const units = [
		{ id: 'n2', title: 'Decenas y unidades', available: false },
		{ id: 's5', title: 'Sumas llevando', available: false },
		{ id: 's6', title: unitS6().title, available: true },
		{ id: 's7a', title: unitS7a().title, available: true },
		{ id: 's7b', title: 'Llevar con ceros', available: false }
	];
</script>

<main>
	<h1>Matika</h1>
	<h2>Tema: Suma y resta</h2>
	<div class="path">
		{#each units as u (u.id)}
			{#if u.available}
				<a class="unit btn primary" href="{base}/learn/{u.id}">{u.title}</a>
			{:else}
				<span class="unit btn locked">🔒 {u.title}</span>
			{/if}
		{/each}
	</div>
</main>

<style>
	main {
		max-width: 700px;
		margin: 0 auto;
		padding: 2rem;
		text-align: center;
	}
	h1 {
		font-size: 3rem;
		margin: 0;
	}
	.path {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.6rem;
		margin-top: 2rem;
	}
	.unit {
		display: block;
		width: 340px;
		text-decoration: none;
		font-size: 1.3rem;
		padding: 0.8rem;
	}
	.locked {
		opacity: 0.5;
	}
</style>
