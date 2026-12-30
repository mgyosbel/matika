<script lang="ts">
	import FractionText from '$lib/activities/fractions/FractionText.svelte';
	import PercentVisual from '$lib/activities/percentages/PercentVisual.svelte';
	import { formatDecimal, formatPercent } from '$lib/math/fdp';
	import type { FdpDemo } from './activity';

	let { widget }: { widget: FdpDemo; ondone?: () => void } = $props();
</script>

<div class="fdp-demo">
	<PercentVisual kind={widget.visual ?? 'grid'} percent={widget.percent} />
	<div class="trio-row">
		<span class="chip">
			<FractionText num={widget.fraction.num} den={widget.fraction.den} size="1.45rem" />
		</span>
		<span class="eq-sym">=</span>
		<span class="chip">{formatDecimal(widget.decimal)}</span>
		<span class="eq-sym">=</span>
		<span class="chip highlight">{formatPercent(widget.percent)}</span>
	</div>
	{#if widget.caption}
		<p class="demo-cap">{widget.caption}</p>
	{/if}
</div>

<style>
	.fdp-demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.7rem;
		width: 100%;
		padding: 0.25rem;
	}
	.trio-row {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		font-family: var(--digits);
		font-weight: 800;
		font-size: clamp(1.15rem, 3.4cqi, 1.55rem);
		color: var(--ink);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.2rem 0.65rem;
		border: 2.5px solid var(--ink);
		border-radius: 10px;
		background: #fffdf7;
		min-height: 44px;
	}
	.chip.highlight {
		background: #ffe27a;
	}
	.eq-sym {
		font-size: 1.35rem;
	}
	.demo-cap {
		margin: 0;
		font-weight: 700;
		font-size: clamp(0.92rem, 2.6cqi, 1.1rem);
		color: var(--ink);
		text-align: center;
	}
</style>
