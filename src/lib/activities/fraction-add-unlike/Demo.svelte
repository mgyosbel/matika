<script lang="ts">
	import { answerOfAddUnlike, commonDenominatorParts, MINUS } from '$lib/math/fraction-add-unlike';
	import FractionText from '../fractions/FractionText.svelte';
	import AddUnlikeVisual from './AddUnlikeVisual.svelte';
	import type { AddUnlikeDemo } from './activity';

	let { widget }: { widget: AddUnlikeDemo } = $props();
	const problem = $derived({
		op: widget.op,
		a: widget.a,
		denA: widget.denA,
		b: widget.b,
		denB: widget.denB,
		kind: 'related' as const,
		simplifyResult: true,
		story: null
	});
	const parts = $derived(commonDenominatorParts(problem));
	const result = $derived(answerOfAddUnlike(problem));
	const opSymbol = $derived(widget.op === 'add' ? '+' : MINUS);
</script>

<div class="demo">
	<div class="eq">
		<FractionText num={widget.a} den={widget.denA} size="clamp(1.15rem, 4.2cqi, 1.55rem)" />
		<span class="op" aria-hidden="true">{opSymbol}</span>
		<FractionText num={widget.b} den={widget.denB} size="clamp(1.15rem, 4.2cqi, 1.55rem)" />
		<span class="op" aria-hidden="true">=</span>
		<FractionText num={parts.numA} den={parts.commonDen} size="clamp(1.15rem, 4.2cqi, 1.55rem)" />
		<span class="op" aria-hidden="true">{opSymbol}</span>
		<FractionText num={parts.numB} den={parts.commonDen} size="clamp(1.15rem, 4.2cqi, 1.55rem)" />
		<span class="op" aria-hidden="true">=</span>
		<FractionText num={result.num} den={result.den} size="clamp(1.15rem, 4.2cqi, 1.55rem)" />
	</div>
	<AddUnlikeVisual op={widget.op} a={widget.a} denA={widget.denA} b={widget.b} denB={widget.denB} showCommon />
	{#if widget.caption}
		<p class="caption">{widget.caption}</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.5rem, 2cqb, 0.9rem);
		width: 100%;
	}
	.eq {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: clamp(0.3rem, 1.5cqi, 0.65rem);
	}
	.op {
		font-family: var(--digits);
		font-size: clamp(1.15rem, 4.2cqi, 1.6rem);
		font-weight: 700;
		color: var(--ink);
	}
	.caption {
		margin: 0;
		font-weight: 700;
		color: var(--ink);
		text-align: center;
	}
</style>
