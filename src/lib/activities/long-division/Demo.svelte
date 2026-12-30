<script lang="ts">
	import { formatPrueba, solveGalera } from '$lib/math/long-division';
	import type { LongDivDemo } from './activity';
	import GaleraBoard from './GaleraBoard.svelte';

	let { widget: w }: { widget: LongDivDemo; ondone: () => void } = $props();

	const plan = $derived(solveGalera(w.dividend, w.divisor));
	const prueba = $derived(formatPrueba(plan.quotient, plan.divisor, plan.remainder, plan.dividend));
</script>

<div class="demo-galera">
	<GaleraBoard dividend={w.dividend} divisor={w.divisor} showArc={w.showArc ?? true} reveal />
	<p class="prueba">Prueba: <strong>{prueba}</strong></p>
</div>

<style>
	.demo-galera {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
	}

	.prueba {
		margin: 0;
		font-size: 1rem;
		color: var(--ink, #233040);
		font-variant-numeric: tabular-nums;
	}
</style>
