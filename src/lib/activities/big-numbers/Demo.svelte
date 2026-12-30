<script lang="ts">
	import { bigDigitsOf, bigNumberWord, compareSign, firstDiffPlace, formatBig } from '$lib/math/big-numbers';
	import type { BigNumberDemo } from './activity';
	import PlaceTable from './PlaceTable.svelte';

	let { widget }: { widget: BigNumberDemo; ondone?: () => void } = $props();
</script>

<div class="demo">
	{#if widget.type === 'table'}
		<PlaceTable nums={[widget.n]} highlight={widget.highlight} />
		<p class="formatted">{formatBig(widget.n)}</p>
		<p class="word">«{bigNumberWord(widget.n)}»</p>
	{:else if widget.type === 'grouping'}
		<div class="group-list">
			{#each widget.nums as n (n)}
				<div class="group-card">
					<span class="formatted">{formatBig(n)}</span>
					<span class="word-sm">«{bigNumberWord(n)}»</span>
				</div>
			{/each}
		</div>
	{:else}
		{@const diff = firstDiffPlace(widget.a, widget.b)}
		{@const op = compareSign(widget.a, widget.b)}
		<PlaceTable nums={[widget.a, widget.b]} highlight={diff >= 0 ? diff : undefined} />
		<p class="formatted">
			{formatBig(widget.a)} <strong class="op-badge">{op}</strong>
			{formatBig(widget.b)}
		</p>
		{#if bigDigitsOf(widget.a) !== bigDigitsOf(widget.b)}
			<p class="note">{formatBig(widget.a)} tiene {bigDigitsOf(widget.a)} cifras; {formatBig(widget.b)} tiene {bigDigitsOf(widget.b)}.</p>
		{/if}
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.45rem, 2cqb, 0.9rem);
		width: 100%;
		max-width: 36rem;
	}
	.formatted {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.45rem, 6cqi, 2.5rem);
		font-weight: 700;
		line-height: 1.1;
		text-align: center;
		white-space: nowrap;
	}
	.word {
		margin: 0;
		font-size: clamp(1rem, 3.6cqi, 1.45rem);
		text-align: center;
		max-width: 30rem;
	}
	.note {
		margin: 0;
		font-size: clamp(0.92rem, 3cqi, 1.2rem);
		text-align: center;
		color: var(--pencil);
	}
	.op-badge {
		display: inline-block;
		padding: 0 0.4rem;
		margin: 0 0.25rem;
		background: #ffe27a;
		border: 2px solid var(--ink);
		border-radius: 8px;
	}
	.group-list {
		display: flex;
		flex-direction: column;
		gap: clamp(0.45rem, 1.8cqb, 0.75rem);
		width: 100%;
		max-width: 28rem;
	}
	.group-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		padding: clamp(0.35rem, 1.5cqb, 0.65rem) 0.9rem;
		background: #fff;
		border: 2.5px solid var(--ink);
		border-radius: 12px;
		box-shadow: 3px 3px 0 var(--ink);
	}
	.word-sm {
		font-size: clamp(0.88rem, 3cqi, 1.15rem);
		text-align: center;
	}
	@media (max-height: 500px) {
		.demo {
			gap: 0.3rem;
		}
		.formatted {
			font-size: 1.4rem;
		}
		.word {
			font-size: 0.95rem;
		}
		.group-card {
			padding: 0.22rem 0.65rem;
		}
		.word-sm {
			font-size: 0.85rem;
		}
	}
</style>
