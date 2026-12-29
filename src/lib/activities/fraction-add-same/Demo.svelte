<script lang="ts">
	import { MINUS } from '$lib/math/fraction-add-same';
	import FractionText from '../fractions/FractionText.svelte';
	import AddSameVisual from './AddSameVisual.svelte';
	import type { AddSameDemo } from './activity';

	let { widget }: { widget: AddSameDemo } = $props();
	const result = $derived(widget.op === 'add' ? widget.a + widget.b : widget.a - widget.b);
	const opSymbol = $derived(widget.op === 'add' ? '+' : MINUS);
</script>

<div class="demo">
	<div class="eq">
		<FractionText num={widget.a} den={widget.den} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
		<span class="op" aria-hidden="true">{opSymbol}</span>
		<FractionText num={widget.b} den={widget.den} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
		<span class="op" aria-hidden="true">=</span>
		<FractionText num={result} den={widget.den} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
	</div>
	<AddSameVisual op={widget.op} a={widget.a} b={widget.b} den={widget.den} visual={widget.visual} />
	{#if widget.caption}
		<p class="caption">{widget.caption}</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.6rem, 2.5cqb, 1.1rem);
		width: 100%;
	}
	.eq {
		display: flex;
		align-items: center;
		gap: clamp(0.45rem, 2cqi, 0.85rem);
	}
	.op {
		font-family: var(--digits);
		font-size: clamp(1.3rem, 5cqi, 1.9rem);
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
