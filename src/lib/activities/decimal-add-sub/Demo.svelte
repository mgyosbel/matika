<script lang="ts">
	import { resultOfDecimalAddSub, toColumnDigits } from '$lib/math/decimal-add-sub';
	import type { DecimalAddSubDemo } from './activity';

	let { widget }: { widget: DecimalAddSubDemo; ondone?: () => void } = $props();

	const hasHundredths = $derived(
		Boolean(widget.padZero) || widget.a100 % 10 !== 0 || widget.b100 % 10 !== 0 || resultOfDecimalAddSub(widget) % 10 !== 0
	);
	const a = $derived(toColumnDigits(widget.a100, hasHundredths));
	const b = $derived(toColumnDigits(widget.b100, hasHundredths));
	const res = $derived(toColumnDigits(resultOfDecimalAddSub(widget), hasHundredths));
	const aPadded = $derived(Boolean(widget.padZero) && widget.a100 % 10 === 0);
	const bPadded = $derived(Boolean(widget.padZero) && widget.b100 % 10 === 0);
</script>

<div class="demo-wrap">
	<div class={['col-grid', hasHundredths && 'has-h']} aria-label="Cálculo en columna con la coma alineada">
		<div class="hdr"></div>
		<div class="hdr">U</div>
		<div class="hdr comma-col">,</div>
		<div class="hdr">d</div>
		{#if hasHundredths}
			<div class="hdr">c</div>
		{/if}

		<div class="op-cell"></div>
		<div class="digit">{a.intPart}</div>
		<div class="comma">,</div>
		<div class="digit">{a.tenths}</div>
		{#if hasHundredths}
			<div class={['digit', aPadded && 'padded']}>{a.hundredths}</div>
		{/if}

		<div class="op-cell">{widget.op}</div>
		<div class="digit">{b.intPart}</div>
		<div class="comma">,</div>
		<div class="digit">{b.tenths}</div>
		{#if hasHundredths}
			<div class={['digit', bPadded && 'padded']}>{b.hundredths}</div>
		{/if}

		<div class="bar"></div>

		{#if widget.showResult}
			<div class="op-cell"></div>
			<div class="digit res">{res.intPart}</div>
			<div class="comma res">,</div>
			<div class="digit res">{res.tenths}</div>
			{#if hasHundredths}
				<div class="digit res">{res.hundredths}</div>
			{/if}
		{:else}
			<div class="op-cell"></div>
			<div class="digit q">?</div>
			<div class="comma">,</div>
			<div class="digit q">?</div>
			{#if hasHundredths}
				<div class="digit q">?</div>
			{/if}
		{/if}
	</div>

	{#if widget.caption}
		<p class="caption">{widget.caption}</p>
	{/if}
</div>

<style>
	.demo-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}
	.col-grid {
		display: grid;
		grid-template-columns: 2rem 2.5rem 0.9rem 2.5rem;
		align-items: center;
		justify-items: center;
		gap: 0.15rem 0.2rem;
		padding: 0.75rem 1.25rem;
		background: var(--paper, #fff);
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		font-variant-numeric: tabular-nums;
	}
	.col-grid.has-h {
		grid-template-columns: 2rem 2.5rem 0.9rem 2.5rem 2.5rem;
	}
	.hdr {
		font-size: 0.85rem;
		font-weight: 700;
		color: var(--ink-muted, #555);
		padding-bottom: 0.15rem;
	}
	.op-cell {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--ink);
	}
	.digit {
		font-size: 1.6rem;
		font-weight: 700;
		color: var(--ink);
		min-width: 1.8rem;
		text-align: center;
	}
	.digit.padded {
		color: var(--accent, #2563eb);
		text-decoration: underline dashed;
		text-underline-offset: 4px;
	}
	.comma {
		font-size: 1.6rem;
		font-weight: 800;
		color: var(--accent, #2563eb);
	}
	.digit.res,
	.comma.res {
		color: var(--ok, #15803d);
	}
	.digit.q {
		color: var(--ink-muted, #777);
	}
	.bar {
		grid-column: 1 / -1;
		width: 100%;
		height: 3px;
		background: var(--ink);
		border-radius: 2px;
		margin: 0.2rem 0;
	}
	.caption {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 600;
		color: var(--ink);
		text-align: center;
	}
	@media (max-height: 500px) {
		.col-grid {
			padding: 0.45rem 0.9rem;
		}
		.digit,
		.comma {
			font-size: 1.3rem;
		}
	}
</style>
