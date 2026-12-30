<script lang="ts">
	import { toImproper } from '$lib/math/mixed-numbers';
	import FractionText from '../fractions/FractionText.svelte';
	import MixedVisual from './MixedVisual.svelte';
	import type { MixedDemo } from './activity';

	let { widget }: { widget: MixedDemo } = $props();
	const imp = $derived(toImproper(widget));
</script>

<div class="demo">
	<div class="eq">
		{#if widget.kind === 'to-mixed'}
			<FractionText num={imp.num} den={imp.den} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
			<span class="op" aria-hidden="true">=</span>
			<span class="whole">{widget.whole}</span>
			<FractionText num={widget.num} den={widget.den} size="clamp(1.05rem, 4cqi, 1.5rem)" />
		{:else}
			<span class="whole">{widget.whole}</span>
			<FractionText num={widget.num} den={widget.den} size="clamp(1.05rem, 4cqi, 1.5rem)" />
			<span class="op" aria-hidden="true">=</span>
			<FractionText num={imp.num} den={imp.den} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
		{/if}
	</div>
	<MixedVisual whole={widget.whole} num={widget.num} den={widget.den} visual={widget.visual} />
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
	.whole {
		font-family: var(--digits);
		font-size: clamp(1.7rem, 6cqi, 2.4rem);
		font-weight: 700;
		color: var(--ink);
		line-height: 1;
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
