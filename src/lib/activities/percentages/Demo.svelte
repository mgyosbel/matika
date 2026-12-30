<script lang="ts">
	import FractionText from '$lib/activities/fractions/FractionText.svelte';
	import { formatEuros, formatPercent, formatSpNumber, percentOf } from '$lib/math/percentages';
	import type { PercentageDemo } from './activity';
	import PercentVisual from './PercentVisual.svelte';

	let { widget }: { widget: PercentageDemo; ondone?: () => void } = $props();
</script>

<div class="pct-demo">
	{#if widget.kind === 'grid'}
		<PercentVisual kind="grid" percent={widget.percent} />
		{#if widget.showFraction}
			<div class="eq-row">
				<FractionText num={widget.percent} den={100} size="1.45rem" />
				<span class="eq-sym">=</span>
				<span class="eq-val">{formatPercent(widget.percent)}</span>
			</div>
		{/if}
	{:else if widget.kind === 'benchmark'}
		{@const res = percentOf(widget.percent, widget.total)}
		<PercentVisual kind="bar" percent={widget.percent} total={widget.total} />
		<div class="eq-row">
			<span>{formatPercent(widget.percent)} de {formatSpNumber(widget.total)}</span>
			<span class="eq-sym">=</span>
			<span class="eq-val">{formatSpNumber(res)}</span>
		</div>
	{:else}
		{@const delta = percentOf(widget.percent, widget.price)}
		{@const finalPrice = widget.kindWord === 'discount' ? widget.price - delta : widget.price + delta}
		<PercentVisual kind="bar" percent={widget.percent} total={widget.price} />
		<div class="eq-row">
			<span>{formatEuros(widget.price)} {widget.kindWord === 'discount' ? '−' : '+'} {formatEuros(delta)}</span>
			<span class="eq-sym">=</span>
			<span class="eq-val">{formatEuros(finalPrice)}</span>
		</div>
	{/if}

	{#if widget.caption}
		<p class="demo-cap">{widget.caption}</p>
	{/if}
</div>

<style>
	.pct-demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.7rem;
		width: 100%;
		padding: 0.25rem;
	}
	.eq-row {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		font-family: var(--digits);
		font-weight: 800;
		font-size: clamp(1.2rem, 3.6cqi, 1.65rem);
		color: var(--ink);
	}
	.eq-sym {
		font-size: 1.4rem;
	}
	.eq-val {
		padding: 0.15rem 0.6rem;
		border: 2.5px solid var(--ink);
		border-radius: 10px;
		background: #ffe27a;
	}
	.demo-cap {
		margin: 0;
		font-weight: 700;
		font-size: clamp(0.95rem, 2.8cqi, 1.15rem);
		color: var(--ink);
		text-align: center;
	}
</style>
