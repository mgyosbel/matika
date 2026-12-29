<script lang="ts">
	import { ROMAN_SYMBOLS, type RomanSymbol } from '$lib/math/roman';

	/**
	 * Compact 7-symbol reference card for Explore and Guided Steps (hidden on Independent and Reto).
	 * Colour-blind-safe: repeatable symbols (I, X, C, M) have a solid border and «×3» badge;
	 * non-repeatable symbols (V, L, D) have a dashed border and «×1» badge.
	 */
	let {
		highlight = [],
		showRule = false
	}: {
		highlight?: readonly RomanSymbol[];
		showRule?: boolean;
	} = $props();
</script>

<div class="chart" role="list" aria-label="Tabla de números romanos">
	{#each ROMAN_SYMBOLS as item (item.symbol)}
		<div class={['chip', { repeat: item.repeatable, once: !item.repeatable, hi: highlight.includes(item.symbol) }]} role="listitem">
			<span class="sym">{item.symbol}</span>
			<span class="val">{item.value}</span>
			{#if showRule}
				<span class="rule">{item.repeatable ? '×3' : '×1'}</span>
			{/if}
		</div>
	{/each}
</div>

<style>
	.chart {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: clamp(0.18rem, 0.7cqi, 0.45rem);
		width: min(100%, 26rem);
	}
	.chip {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-width: 0;
		padding: clamp(0.15rem, 0.8cqb, 0.25rem) clamp(0.12rem, 0.5cqi, 0.3rem);
		border: 2px solid var(--ink);
		border-radius: 9px;
		background: #fffdf4;
		line-height: 1.05;
	}
	.chip.once {
		border-style: dashed;
		background: #f5f2e6;
	}
	.chip.hi {
		background: #ffe27a;
		border-width: 3px;
		border-style: solid;
	}
	.sym {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(0.95rem, 3.2cqi, 1.35rem);
		font-weight: 700;
		color: var(--ink);
	}
	.val {
		font-family: var(--digits);
		font-size: clamp(0.66rem, 2.1cqi, 0.92rem);
		color: var(--pencil);
		white-space: nowrap;
	}
	.rule {
		font-family: var(--digits);
		font-size: 0.62rem;
		font-weight: 700;
		color: var(--ink);
		margin-top: 0.08rem;
	}
	@media (max-height: 500px) {
		.chip {
			padding: 0.12rem 0.14rem;
		}
		.sym {
			font-size: 0.92rem;
		}
		.val {
			font-size: 0.65rem;
		}
	}
</style>
