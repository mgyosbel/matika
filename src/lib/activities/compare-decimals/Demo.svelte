<script lang="ts">
	import DecimalVisual from '$lib/activities/decimals/DecimalVisual.svelte';
	import { formatDecimal } from '$lib/math/decimals';
	import { roundToTenth100, roundToUnit100 } from '$lib/math/compare-decimals';
	import type { CompareDecimalDemo } from './activity';

	let { widget }: { widget: CompareDecimalDemo; ondone?: () => void } = $props();

	const roundStart = $derived(
		widget.kind === 'round-line' ? (widget.target === 'unit' ? Math.floor(widget.value100 / 100) : Math.floor(widget.value100 / 10) / 10) : 0
	);
	const rounded = $derived(widget.kind === 'round-line' ? (widget.target === 'unit' ? roundToUnit100(widget.value100) : roundToTenth100(widget.value100)) : 0);
</script>

<div class="cmp-dec-demo">
	{#if widget.kind === 'compare-grid'}
		<div class="pair">
			<div class="item">
				<DecimalVisual kind="grid" value100={widget.a100} />
				<span class="lbl">{formatDecimal(widget.a100)}</span>
			</div>
			<div class="item">
				<DecimalVisual kind="grid" value100={widget.b100} />
				<span class="lbl">{formatDecimal(widget.b100)}</span>
			</div>
		</div>
	{:else if widget.kind === 'compare-table'}
		<div class="pair">
			<div class="item">
				<DecimalVisual kind="table" value100={widget.a100} />
			</div>
			<div class="item">
				<DecimalVisual kind="table" value100={widget.b100} />
			</div>
		</div>
	{:else if widget.kind === 'round-line'}
		<div class="round-wrap">
			<div class="round-labels">
				<span>{formatDecimal(Math.round(roundStart * 100))}</span>
				<span class="mid">{formatDecimal(widget.value100)}</span>
				<span>{formatDecimal(Math.round((roundStart + (widget.target === 'unit' ? 1 : 0.1)) * 100))}</span>
			</div>
			<p class="round-eq">{formatDecimal(widget.value100)} ≈ <strong>{formatDecimal(rounded)}</strong></p>
		</div>
	{/if}

	{#if widget.caption}
		<p class="demo-cap">{widget.caption}</p>
	{/if}
</div>

<style>
	.cmp-dec-demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.7rem;
		width: 100%;
		padding: 0.25rem;
	}
	.pair {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1.2rem;
		width: 100%;
	}
	.item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
	}
	.lbl {
		font-family: var(--digits);
		font-weight: 800;
		font-size: 1.35rem;
		color: var(--ink);
	}
	.round-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.65rem;
		width: min(100%, 420px, 90cqi);
		padding: 0.85rem 1rem;
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		background: #fffdf7;
	}
	.round-labels {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		font-family: var(--digits);
		font-weight: 800;
		font-size: 1.25rem;
		color: var(--ink);
	}
	.mid {
		padding: 0.15rem 0.55rem;
		border: 2px solid var(--ink);
		border-radius: 8px;
		background: #ffe27a;
	}
	.round-eq {
		margin: 0;
		font-family: var(--digits);
		font-size: 1.3rem;
		color: var(--ink);
	}
	.demo-cap {
		margin: 0;
		font-weight: 700;
		font-size: clamp(0.95rem, 2.8cqi, 1.15rem);
		color: var(--ink);
		text-align: center;
	}
</style>
