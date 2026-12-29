<script lang="ts">
	import { enumerateByRow, itemsOf, SCENARIOS, type ScenarioId } from '$lib/math/combinations';
	import ItemArt from './ItemArt.svelte';
	import PairBadge from './PairBadge.svelte';

	/**
	 * Table view of combinations (rows = first choice, cols = second choice),
	 * visually connecting to X1's equal groups (a rows of b).
	 */
	let {
		scenario,
		a,
		b,
		showRowTotals = false,
		highlightSwap = false
	}: {
		scenario: ScenarioId;
		a: number;
		b: number;
		showRowTotals?: boolean;
		highlightSwap?: boolean;
	} = $props();

	const first = $derived(itemsOf(scenario, 'first', a));
	const second = $derived(itemsOf(scenario, 'second', b));
	const rows = $derived(enumerateByRow(first, second));
	const s = $derived(SCENARIOS[scenario]);
	const colsCount = $derived(b + (showRowTotals ? 1 : 0));
	const artSize = $derived(b >= 4 || a >= 4 ? '1.2rem' : '1.4rem');
</script>

<div class="table-wrap" role="table" aria-label="Tabla de {a} filas y {b} columnas de {s.resultMany}">
	<div class="grid" style:--cols={colsCount}>
		<div class="corner" role="columnheader">
			{#if s.orderedSameSet}
				<span>Abajo ↓ / Arriba →</span>
			{:else}
				<span>×</span>
			{/if}
		</div>
		{#each second as colItem, ci (colItem.id)}
			<div class="col-head" role="columnheader">
				<ItemArt {scenario} role="second" item={colItem} size={artSize} seed={20 + ci} />
				<span class="head-text">{colItem.short}</span>
			</div>
		{/each}
		{#if showRowTotals}
			<div class="col-head total-head" role="columnheader"><span>Fila</span></div>
		{/if}

		{#each rows as row, ri (first[ri].id)}
			<div class="row-head" role="rowheader">
				<ItemArt {scenario} role="first" item={first[ri]} size={artSize} seed={10 + ri} />
				<span class="head-text">{first[ri].short}</span>
			</div>
			{#each row as pair, ci (pair[1])}
				{@const swapped = highlightSwap && ((ri === 0 && ci === 1) || (ri === 1 && ci === 0))}
				<div class="cell" class:swapped role="cell">
					<PairBadge {scenario} {pair} size={artSize} compact={true} />
				</div>
			{/each}
			{#if showRowTotals}
				<div class="row-total" role="cell">{row.length}</div>
			{/if}
		{/each}
	</div>
</div>

<style>
	.table-wrap {
		width: 100%;
		max-width: min(32rem, 100%);
		display: flex;
		justify-content: center;
	}
	.grid {
		display: grid;
		grid-template-columns: auto repeat(var(--cols), minmax(0, 1fr));
		border: 2.5px solid var(--ink);
		border-radius: 10px;
		overflow: hidden;
		background: #fffdf6;
		width: 100%;
	}
	.corner,
	.col-head,
	.row-head,
	.cell,
	.row-total {
		border-right: 1.5px solid var(--ink);
		border-bottom: 1.5px solid var(--ink);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: clamp(0.15rem, 0.8cqb, 0.35rem) clamp(0.15rem, 0.7cqi, 0.35rem);
		min-width: 0;
	}
	.corner {
		font-weight: 800;
		font-size: clamp(0.68rem, 2.2cqi, 0.9rem);
		text-align: center;
		background: #f5efe0;
		line-height: 1.05;
	}
	.col-head,
	.row-head {
		background: #f5efe0;
		gap: 0.1rem;
	}
	.total-head,
	.row-total {
		background: #eaf2fb;
		font-family: var(--digits);
		font-weight: 800;
		font-size: clamp(0.9rem, 3.2cqi, 1.2rem);
	}
	.head-text {
		font-size: clamp(0.62rem, 2.1cqi, 0.82rem);
		font-weight: 700;
		line-height: 1;
		text-align: center;
		white-space: nowrap;
	}
	.cell {
		background: #fff;
	}
	.cell.swapped {
		background: #fff0b3;
		box-shadow: inset 0 0 0 2.5px var(--ink);
	}
	.grid > :nth-child(n) {
		box-sizing: border-box;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.corner,
		.col-head,
		.row-head,
		.cell,
		.row-total {
			padding: 0.1rem 0.18rem;
		}
		.head-text {
			font-size: 0.58rem;
		}
	}
	@media (max-height: 500px) {
		.corner,
		.col-head,
		.row-head,
		.cell,
		.row-total {
			padding: 0.1rem 0.18rem;
		}
		.head-text {
			font-size: 0.6rem;
		}
	}
</style>
