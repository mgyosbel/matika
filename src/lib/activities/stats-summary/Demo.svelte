<script lang="ts">
	import { onMount } from 'svelte';
	import { maxOf, meanOf, minOf, modeOf, rangeOf, sumOf } from '$lib/math/stats-summary';
	import type { StatsSummaryDemo } from './activity';
	import StatsBarVisual from './StatsBarVisual.svelte';

	let { widget, ondone }: { widget: StatsSummaryDemo; ondone: () => void } = $props();
	onMount(() => ondone());

	const sum = $derived(sumOf(widget.values));
	const mean = $derived(meanOf(widget.values));
	const mode = $derived(modeOf(widget.values));
	const min = $derived(minOf(widget.values));
	const max = $derived(maxOf(widget.values));
	const range = $derived(rangeOf(widget.values));
</script>

<div class="demo-wrap">
	<StatsBarVisual title={widget.title} values={widget.values} kind={widget.kind} showGuide={true} sorted={widget.sorted ?? false} />

	<div class="summary-card">
		<p class="data-line">
			Datos: <strong>{widget.values.join(', ')}</strong> ({widget.values.length} datos)
		</p>
		{#if widget.kind === 'mean'}
			<p class="formula">
				Suma: {widget.values.join(' + ')} = <strong>{sum}</strong>
			</p>
			<p class="formula">
				Media: {sum}{'\u00a0'}:{'\u00a0'}{widget.values.length} = <strong>{mean} {widget.unit}</strong>
			</p>
		{:else if widget.kind === 'mode'}
			<p class="formula">
				El dato que más se repite es <strong>{mode} {widget.unit}</strong>.
			</p>
		{:else}
			<p class="formula">
				Máximo: <strong>{max}</strong> · Mínimo: <strong>{min}</strong>
			</p>
			<p class="formula">
				Rango: {max}
				{'\u2212'}
				{min} = <strong>{range} {widget.unit}</strong>
			</p>
		{/if}
	</div>
</div>

<style>
	.demo-wrap {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}
	.summary-card {
		background: #f8fafc;
		border: 2px solid #cbd5e1;
		border-radius: 14px;
		padding: 0.65rem 1rem;
		max-width: 440px;
		width: 100%;
		text-align: center;
	}
	.data-line,
	.formula {
		margin: 0.25rem 0;
		font-size: clamp(0.95rem, 2.6cqi, 1.1rem);
		color: var(--ink, #1f2937);
	}
</style>
