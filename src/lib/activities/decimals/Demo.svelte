<script lang="ts">
	import FractionText from '$lib/activities/fractions/FractionText.svelte';
	import { formatDecimal } from '$lib/math/decimals';
	import type { DecimalDemo } from './activity';
	import DecimalVisual from './DecimalVisual.svelte';

	let { widget }: { widget: DecimalDemo; ondone?: () => void } = $props();
</script>

<div class="dec-demo">
	{#if widget.kind === 'bar'}
		<DecimalVisual kind="bar" value100={widget.value100} />
		{#if widget.showFraction}
			<div class="eq-row">
				<FractionText num={Math.round(widget.value100 / 10)} den={10} size="1.5rem" />
				<span class="eq-sym">=</span>
				<span class="eq-dec">{formatDecimal(widget.value100)}</span>
			</div>
		{/if}
	{:else if widget.kind === 'grid'}
		<DecimalVisual kind="grid" value100={widget.value100} />
		{#if widget.showFraction}
			<div class="eq-row">
				<FractionText num={widget.value100 % 100 === 0 && widget.value100 > 0 ? 100 : widget.value100 % 100} den={100} size="1.5rem" />
				<span class="eq-sym">=</span>
				<span class="eq-dec">{formatDecimal(widget.value100, true)}</span>
			</div>
		{/if}
	{:else if widget.kind === 'table'}
		<DecimalVisual kind="table" value100={widget.value100} highlight={widget.highlight} />
	{:else if widget.kind === 'line'}
		<DecimalVisual kind="line" start={widget.start} value100={widget.value100} />
	{:else if widget.kind === 'compare-bar-grid'}
		<div class="cmp-pair">
			<div class="cmp-item">
				<DecimalVisual kind="bar" value100={widget.tenths * 10} />
				<span class="cmp-lbl">{formatDecimal(widget.tenths * 10)}</span>
			</div>
			<div class="cmp-item">
				<DecimalVisual kind="grid" value100={widget.hundredths} />
				<span class="cmp-lbl">{formatDecimal(widget.hundredths, true)}</span>
			</div>
		</div>
	{/if}

	{#if widget.caption}
		<p class="demo-cap">{widget.caption}</p>
	{/if}
</div>

<style>
	.dec-demo {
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
		align-items: center;
		gap: 0.7rem;
		font-family: var(--digits);
		font-weight: 800;
		font-size: 1.7rem;
		color: var(--ink);
	}
	.eq-sym {
		font-size: 1.5rem;
	}
	.eq-dec {
		padding: 0.15rem 0.6rem;
		border: 2.5px solid var(--ink);
		border-radius: 10px;
		background: #ffe27a;
	}
	.cmp-pair {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1.2rem;
		width: 100%;
	}
	.cmp-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
	}
	.cmp-lbl {
		font-family: var(--digits);
		font-weight: 800;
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
