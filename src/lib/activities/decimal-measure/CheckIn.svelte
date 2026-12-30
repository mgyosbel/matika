<script lang="ts">
	import type { DecimalMeasureProblem } from '$lib/math/decimal-measure';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';

	let {
		problem,
		answer = $bindable(null)
	}: {
		problem: DecimalMeasureProblem;
		answer?: number | null;
	} = $props();

	const options = $derived(
		problem.options.map((o, value) => ({
			value,
			label: o.label
		}))
	);
</script>

<div class="checkin">
	<p class="ask">{problem.prompt}</p>
	{#if problem.equation}
		<p class="eq" aria-label={problem.equationSpoken ?? problem.equation}>{problem.equation}</p>
	{/if}
	<MultipleChoice {options} bind:answer />
</div>

<style>
	.checkin {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.45rem;
		width: min(100%, 560px);
	}
	.checkin :global(.choices) {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		width: 100%;
	}
	.checkin :global(.choice) {
		min-height: 48px;
		padding: 0.45rem 0.75rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(0.95rem, 2.8cqi, 1.15rem);
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
	.eq {
		margin: 0;
		font-size: clamp(1.05rem, 3.4cqi, 1.35rem);
		font-weight: 800;
		color: var(--ink);
	}
</style>
