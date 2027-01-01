<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import { BUCKET_MAX, DIALS, g, kg, l, litros } from '$lib/math/mass';
	import type { MassDemo } from './activity';
	import Balance from './Balance.svelte';
	import { bucketLabels, jugLabels } from './layout';
	import Scale from './Scale.svelte';
	import Vessel from './Vessel.svelte';

	let { widget, ondone }: { widget: MassDemo; ondone: () => void } = $props();

	let shown = $state(0);
	/** Taps to play it through: one weighing, one per scale step (100 g or 1 kg), one per cuarto de litro. */
	const total = $derived(
		widget.type === 'balance'
			? 1
			: widget.type === 'scale'
				? widget.value / (widget.dial === 'g' ? DIALS.g.step : 1)
				: widget.type === 'jug'
					? widget.quarters
					: widget.litres
	);
	const done = $derived(shown >= total);
	const value = $derived(widget.type === 'scale' ? shown * (widget.dial === 'g' ? DIALS.g.step : 1) : 0);
	const JUG_SAY = ['un cuarto de litro', 'medio litro', 'tres cuartos de litro', '1 litro'];

	function more() {
		if (done) return;
		shown += 1;
		if (widget.type === 'scale') speak(widget.dial === 'g' ? `${shown * DIALS.g.step} gramos` : `${shown} ${shown === 1 ? 'kilo' : 'kilos'}`);
		else if (widget.type === 'jug') speak(JUG_SAY[shown - 1]);
		else if (widget.type === 'bucket') speak(litros(shown));
		if (shown >= total) ondone();
	}
</script>

<div class="col">
	{#if widget.type === 'balance'}
		<div class="card balance"><Balance things={widget.things} level={!done} /></div>
		<button class="btn primary" disabled={done} onclick={more}>Pesar</button>
	{:else if widget.type === 'scale'}
		<div class="card scale"><Scale dial={widget.dial} thing={widget.thing} {value} numbers /></div>
		<p class="count">{widget.dial === 'g' ? g(value) : kg(value)}</p>
		<button class="btn primary" disabled={done} onclick={more}>Otro</button>
	{:else if widget.type === 'bucket'}
		<div class="card jug"><Vessel kind="bucket" marks={BUCKET_MAX} filled={shown} labels={bucketLabels(true)} /></div>
		<p class="count">{l(shown)}</p>
		<button class="btn primary" disabled={done} onclick={more}>Otro</button>
	{:else}
		<div class="card jug"><Vessel kind="jug" marks={4} filled={shown} labels={jugLabels(true)} /></div>
		<button class="btn primary" disabled={done} onclick={more}>Otro</button>
	{/if}
</div>

<style>
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
	}
	.col .btn {
		font-size: 1.5rem;
		padding: 0.6rem 2rem;
		min-height: 44px;
	}
	.card {
		background: #fff;
		padding: 0.5rem;
		border-radius: 1rem;
		border: 2px solid var(--ink, #222);
		box-sizing: border-box;
	}
	.balance {
		width: min(100%, 24rem, (100cqb - 5rem) * 1.5);
		aspect-ratio: 1.5;
	}
	.scale {
		width: min(100%, 14rem, (100cqb - 8rem) * 0.8);
		aspect-ratio: 0.8;
	}
	.jug {
		width: min(100%, 18rem, (100cqb - 5rem) * 1.2);
		aspect-ratio: 1.2;
	}
	.count {
		margin: 0;
		font-family: var(--digits);
		font-size: 1.6rem;
		font-weight: 700;
	}
</style>
