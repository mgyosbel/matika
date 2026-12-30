<script lang="ts">
	import FractionText from '../fractions/FractionText.svelte';
	import MultiplyVisual from './MultiplyVisual.svelte';
	import type { MultiplyDemo } from './activity';

	let { widget }: { widget: MultiplyDemo } = $props();
	const resNum = $derived(widget.type === 'whole' ? widget.whole * widget.num : widget.a * widget.c);
	const resDen = $derived(widget.type === 'whole' ? widget.den : widget.b * widget.d);
</script>

<div class="demo">
	<div class="eq">
		{#if widget.type === 'whole'}
			<span class="whole">{widget.whole}</span>
			<span class="op" aria-hidden="true">×</span>
			<FractionText num={widget.num} den={widget.den} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
		{:else}
			<FractionText num={widget.a} den={widget.b} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
			<span class="op" aria-hidden="true">×</span>
			<FractionText num={widget.c} den={widget.d} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
		{/if}
		<span class="op" aria-hidden="true">=</span>
		<FractionText num={resNum} den={resDen} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
	</div>
	<MultiplyVisual model={widget} />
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
	.whole,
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
