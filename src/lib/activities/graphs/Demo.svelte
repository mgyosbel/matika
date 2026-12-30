<script lang="ts">
	import type { GraphDemo } from './activity';
	import LineGraph from './LineGraph.svelte';
	import PieChart from './PieChart.svelte';

	let { widget, ondone }: { widget: GraphDemo; ondone: () => void } = $props();

	let step = $state(0);

	const total = $derived(widget.type === 'line' ? widget.series.labels.length : widget.chart.sectors.length);

	function next() {
		if (step < total - 1) {
			step += 1;
		} else {
			ondone();
		}
	}

	const label = $derived(
		widget.type === 'line'
			? `${widget.series.labels[step]}: ${widget.series.values[step]} ${widget.series.unit}`
			: `${widget.chart.sectors[step].label}: ${widget.chart.sectors[step].percent}\u00a0%`
	);
</script>

<div class="demo">
	{#if widget.type === 'line'}
		<LineGraph series={widget.series} highlightIndices={[step]} showGuide={true} />
	{:else}
		<PieChart chart={widget.chart} highlightIndex={step} />
	{/if}
	<p class="callout">{label}</p>
	<button type="button" class="btn-next" onclick={next}>
		{step < total - 1 ? 'Siguiente punto' : 'Listo'}
	</button>
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.65rem;
		width: 100%;
	}
	.callout {
		margin: 0;
		font-weight: 700;
		color: var(--ink);
		font-size: clamp(0.95rem, 2.2cqi, 1.1rem);
	}
	.btn-next {
		min-height: 44px;
		padding: 0.5rem 1.25rem;
		border-radius: 12px;
		border: 2px solid var(--ink);
		background: var(--surface, #fff);
		color: var(--ink);
		font-weight: 700;
		font-size: 1rem;
		cursor: pointer;
	}
</style>
