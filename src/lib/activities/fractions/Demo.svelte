<script lang="ts">
	import { fractionWords } from '$lib/math/fractions';
	import type { FractionDemo } from './activity';
	import FractionFigure from './FractionFigure.svelte';
	import FractionSet from './FractionSet.svelte';
	import FractionText from './FractionText.svelte';

	let { widget }: { widget: FractionDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	{#if widget.kind === 'anatomy'}
		<div class="anatomy">
			<FractionFigure
				shape={widget.shape}
				num={widget.num}
				den={widget.den}
				seed={7}
				numberPieces
				size="min(clamp(7.5rem, 32cqi, 13.5rem), 48cqb)"
				label={fractionWords(widget.num, widget.den)}
			/>
			<div class="anatomy-right">
				<FractionText num={widget.num} den={widget.den} size="clamp(2.2rem, 8cqi, 3.4rem)" showLabels />
				{#if widget.caption}<p class="caption">{widget.caption}</p>{/if}
			</div>
		</div>
	{:else if widget.kind === 'shapes'}
		<div class="row">
			{#each widget.items as item, i (i)}
				<figure class="card">
					<FractionFigure
						shape={item.shape}
						num={item.num}
						den={item.den}
						equal={item.equal}
						seed={i * 17 + 5}
						numberPieces={item.numberPieces ?? false}
						size="min(clamp(5.8rem, 25cqi, 12rem), 44cqb)"
						label={item.caption}
					/>
					{#if item.showFraction}
						<FractionText num={item.num} den={item.den} size="clamp(1.1rem, 4cqi, 1.6rem)" />
					{/if}
					<figcaption>{item.caption}</figcaption>
				</figure>
			{/each}
		</div>
		{#if widget.caption}<p class="caption">{widget.caption}</p>{/if}
	{:else if widget.kind === 'set'}
		<FractionSet item={widget.item} num={widget.num} den={widget.den} label={fractionWords(widget.num, widget.den)} />
		<div class="set-foot">
			<FractionText num={widget.num} den={widget.den} size="clamp(1.6rem, 6cqi, 2.4rem)" />
			{#if widget.caption}<p class="caption">{widget.caption}</p>{/if}
		</div>
	{:else}
		<div class="table-grid">
			{#each widget.dens as d (d)}
				<div class="ref-card">
					<FractionText num={1} den={d} size="clamp(1rem, 3.6cqi, 1.35rem)" />
					<span class="ref-name">{fractionWords(1, d)}</span>
				</div>
			{/each}
		</div>
		{#if widget.caption}<p class="caption">{widget.caption}</p>{/if}
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 1.8cqb, 0.85rem);
		width: 100%;
	}
	.anatomy {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.6rem, 3cqi, 1.8rem);
	}
	.anatomy-right {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.45rem;
	}
	.row {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		align-items: flex-start;
		gap: clamp(0.45rem, 2.8cqi, 1.6rem);
		width: 100%;
	}
	.card {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		flex: 0 1 12.5rem;
		min-width: 0;
	}
	figcaption {
		font-size: clamp(0.82rem, 2.9cqi, 1.08rem);
		font-weight: 700;
		text-align: center;
		line-height: 1.2;
	}
	.set-foot {
		display: flex;
		align-items: center;
		gap: 0.8rem;
	}
	.table-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(0.3rem, 1.6cqi, 0.65rem);
		width: min(100%, 30rem);
	}
	.ref-card {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.5rem;
		padding: clamp(0.28rem, 1.2cqb, 0.5rem) clamp(0.4rem, 1.8cqi, 0.7rem);
		border: 2px solid var(--ink);
		border-radius: 10px;
		background: #fffdf7;
	}
	.ref-name {
		font-size: clamp(0.8rem, 2.7cqi, 1.02rem);
		font-weight: 700;
		line-height: 1.1;
	}
	.caption {
		margin: 0;
		font-family: var(--hand);
		font-size: clamp(0.95rem, 3.4cqi, 1.3rem);
		font-weight: 700;
		text-align: center;
	}
	@media (max-height: 500px) {
		.anatomy {
			flex-wrap: nowrap;
		}
		.caption {
			font-size: 0.95rem;
		}
		figcaption {
			font-size: 0.82rem;
		}
		.ref-name {
			font-size: 0.78rem;
		}
	}
</style>
