<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import type { SexagesimalDemo } from './activity';
	import Protractor from './Protractor.svelte';

	let { widget }: { widget: SexagesimalDemo; ondone?: () => void } = $props();

	const cards = $derived(
		widget.type === 'scale60'
			? widget.domain === 'time'
				? [
						{ label: '1 h = 60 min', spoken: '1 hora son 60 minutos' },
						{ label: '1 min = 60 s', spoken: '1 minuto son 60 segundos' }
					]
				: [
						{ label: '1° = 60′', spoken: '1 grado son 60 minutos' },
						{ label: '1′ = 60″', spoken: '1 minuto son 60 segundos' }
					]
			: []
	);
</script>

<div class="demo">
	{#if widget.type === 'protractor'}
		<Protractor deg={widget.deg} side={widget.side} size="min(22rem, 80cqi, 64cqb)" />
		<p class="caption">
			Coloca el vértice en el centro del transportador y un lado en el <strong>0°</strong>. Lee siempre la misma escala.
		</p>
	{:else}
		<div class="cards">
			{#each cards as card (card.label)}
				<button type="button" class="card" onclick={() => speak(card.spoken)}>
					{card.label}
				</button>
			{/each}
		</div>
		<p class="caption">Para bajar multiplica <strong>× 60</strong>. Para subir divide <strong>: 60</strong>.</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		width: 100%;
	}
	.cards {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
	}
	.card {
		font-family: var(--digits, inherit);
		font-size: clamp(1.3rem, 4cqi, 1.8rem);
		font-weight: 700;
		min-height: 44px;
		padding: 0.7rem 1.2rem;
		border-radius: 14px;
		border: 2.5px solid var(--ink, #222);
		background: var(--paper, #fff);
		color: var(--ink, #222);
		cursor: pointer;
	}
	.caption {
		margin: 0;
		text-align: center;
		font-size: clamp(1rem, 2.8cqi, 1.2rem);
		max-width: 30rem;
	}
</style>
