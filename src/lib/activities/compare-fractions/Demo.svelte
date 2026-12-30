<script lang="ts">
	import { SIGNS } from '$lib/math/compare';
	import { compareFractions, sortedFractions } from '$lib/math/compare-fractions';
	import FractionText from '../fractions/FractionText.svelte';
	import type { CompareFractionDemo } from './activity';
	import CompareBars from './CompareBars.svelte';

	let { widget }: { widget: CompareFractionDemo; ondone: () => void } = $props();

	const displayItems = $derived(
		widget.kind === 'bars'
			? widget.orderDir
				? sortedFractions(widget.items, widget.orderDir).map((i) => widget.items[i])
				: widget.items
			: [widget.a, widget.b]
	);
	const signStr = $derived(
		widget.kind === 'rule'
			? SIGNS[compareFractions(widget.a, widget.b)]
			: widget.compareSign && widget.items.length === 2
				? SIGNS[compareFractions(widget.items[0], widget.items[1])]
				: null
	);
</script>

<div class="demo">
	<CompareBars items={displayItems} maxWidth="min(100%, 26rem)" seed={7} />

	{#if signStr !== null && displayItems.length === 2}
		<div class="equation">
			<FractionText num={displayItems[0].num} den={displayItems[0].den} size="clamp(1.3rem, 5.2cqi, 2rem)" />
			<span class="sign">{signStr}</span>
			<FractionText num={displayItems[1].num} den={displayItems[1].den} size="clamp(1.3rem, 5.2cqi, 2rem)" />
		</div>
	{:else if widget.kind === 'bars' && widget.orderDir}
		<div class="equation order-eq">
			{#each displayItems as f, i (i)}
				{#if i > 0}<span class="sign">{widget.orderDir === 'up' ? '<' : '>'}</span>{/if}
				<FractionText num={f.num} den={f.den} size="clamp(1.15rem, 4.4cqi, 1.7rem)" />
			{/each}
		</div>
	{/if}

	{#if widget.caption}
		<p class="caption">{widget.caption}</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 1.8cqb, 0.9rem);
		width: 100%;
	}
	.equation {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.55rem, 2.4cqi, 1.1rem);
	}
	.order-eq {
		gap: clamp(0.35rem, 1.6cqi, 0.75rem);
	}
	.sign {
		font-family: var(--digits);
		font-size: clamp(1.7rem, 6.2cqi, 2.5rem);
		font-weight: 700;
		line-height: 1;
		color: var(--ink);
	}
	.caption {
		margin: 0;
		font-family: var(--hand);
		font-size: clamp(0.95rem, 3.4cqi, 1.28rem);
		font-weight: 700;
		text-align: center;
		line-height: 1.22;
	}
	@media (max-height: 500px) {
		.demo {
			gap: 0.35rem;
		}
		.caption {
			font-size: 0.92rem;
		}
	}
</style>
