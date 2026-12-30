<script lang="ts">
	import {
		formatDecimalMulDivExpression,
		resultOfDecimalMulDiv,
		scaleFactorForDivisor,
		shiftPlacesForPower10
	} from '$lib/math/decimal-mul-div';
	import { formatDecimal } from '$lib/math/decimals';
	import type { DecimalMulDivDemo } from './activity';

	let { widget }: { widget: DecimalMulDivDemo; ondone?: () => void } = $props();

	const res = $derived(resultOfDecimalMulDiv(widget));
	const places = $derived(widget.kind === 'power10' ? shiftPlacesForPower10(widget.b100) : 0);
	const factor = $derived(widget.kind === 'div-dec' ? scaleFactorForDivisor(widget.b100) : 1);
	const dirWord = $derived(widget.op === '×' ? '→' : '←');
	const dirText = $derived(widget.op === '×' ? 'derecha' : 'izquierda');
</script>

<div class="demo-wrap">
	<div class="card">
		<div class="expr">
			<span>{formatDecimalMulDivExpression(widget)}</span>
			<span class="eq">=</span>
			<span class="res">{formatDecimal(res)}</span>
		</div>

		{#if widget.kind === 'power10'}
			<p class="rule">
				{dirWord} La coma se mueve {places === 1 ? '1 lugar' : `${places} lugares`} a la {dirText}.
			</p>
		{:else if widget.kind === 'div-dec'}
			<p class="rule">
				× {factor} en los dos números: {formatDecimal(widget.a100 * factor)} : {formatDecimal(widget.b100 * factor)} = {formatDecimal(res)}
			</p>
		{:else if widget.kind === 'mul'}
			<p class="rule">Multiplica sin coma y luego coloca el mismo total de cifras decimales.</p>
		{:else}
			<p class="rule">Divide normalmente y escribe la coma al llegar a las décimas.</p>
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
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		padding: 1rem 1.5rem;
		background: var(--paper, #fff);
		border: 2.5px solid var(--ink);
		border-radius: 16px;
		max-width: min(34rem, 92cqi);
	}
	.expr {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--digits);
		font-size: clamp(1.5rem, 4.5cqi, 2.2rem);
		font-weight: 800;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.eq {
		color: var(--ink-muted, #666);
	}
	.res {
		color: var(--ok, #15803d);
	}
	.rule {
		margin: 0;
		font-size: clamp(0.95rem, 2.4cqi, 1.1rem);
		font-weight: 600;
		color: var(--accent, #2563eb);
		text-align: center;
	}
	.caption {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 600;
		color: var(--ink);
		text-align: center;
	}
	@media (max-height: 500px) {
		.card {
			padding: 0.6rem 1rem;
			gap: 0.35rem;
		}
		.expr {
			font-size: 1.35rem;
		}
		.rule {
			font-size: 0.9rem;
		}
	}
</style>
