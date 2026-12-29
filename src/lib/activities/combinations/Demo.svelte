<script lang="ts">
	import {
		buildDuplicateList,
		countCombinations,
		enumeratePairs,
		itemsOf,
		pairKey,
		plural,
		SCENARIOS
	} from '$lib/math/combinations';
	import type { CombinationsDemo } from './activity';
	import ComboTable from './ComboTable.svelte';
	import ItemArt from './ItemArt.svelte';
	import PairBadge from './PairBadge.svelte';
	import TreeDiagram from './TreeDiagram.svelte';

	let { widget }: { widget: CombinationsDemo; ondone: () => void } = $props();

	const s = $derived(SCENARIOS[widget.scenario]);
	const first = $derived(itemsOf(widget.scenario, 'first', widget.a));
	const second = $derived(itemsOf(widget.scenario, 'second', widget.b));
	const total = $derived(countCombinations(first, second));
	const listData = $derived(
		widget.kind === 'list' && widget.dupIndex !== undefined
			? buildDuplicateList(first, second, widget.dupIndex, widget.seed ?? 1)
			: { list: enumeratePairs(first, second), duplicate: null }
	);
	const dupKey = $derived(listData.duplicate ? pairKey(listData.duplicate) : null);
	const repeatedSum = $derived(Array.from({ length: widget.a }, () => widget.b).join(' + '));
</script>

<div class="demo">
	{#if widget.kind === 'list'}
		<div class="list-grid">
			{#each listData.list as pair, i (pairKey(pair) + '-' + i)}
				{@const isDup = dupKey === pairKey(pair)}
				<div class="card" class:dup={isDup}>
					<PairBadge scenario={widget.scenario} {pair} size="1.7rem" />
					{#if isDup}<span class="badge">{s.resultFem ? 'Repetida' : 'Repetido'}</span>{/if}
				</div>
			{/each}
		</div>
		<p class="caption">
			{#if dupKey}
				{s.resultFem ? 'La marcada' : 'El marcado'} sale 2 veces, pero se cuenta solo 1: <strong>{plural(total, s.resultOne, s.resultMany)}</strong> {s.resultFem ? 'distintas' : 'distintos'}.
			{:else}
				En total: <strong>{plural(total, s.resultOne, s.resultMany)}</strong> ({repeatedSum} = {total}).
			{/if}
		</p>
	{:else if widget.kind === 'table'}
		<ComboTable scenario={widget.scenario} a={widget.a} b={widget.b} showRowTotals={true} highlightSwap={widget.highlightSwap ?? false} />
		<p class="caption">
			{widget.a} {widget.a === 1 ? 'fila' : 'filas'} de {widget.b}: <strong>{repeatedSum} = {widget.a} × {widget.b} = {total}</strong>
		</p>
	{:else if widget.kind === 'tree'}
		<TreeDiagram scenario={widget.scenario} a={widget.a} b={widget.b} showCounts={true} />
		<p class="caption">
			{widget.a} ramas × {widget.b} opciones = <strong>{total}</strong>
		</p>
	{:else}
		<div class="mul-box">
			<div class="group-row">
				{#each first as item, i (item.id)}
					<div class="group-pill">
						<ItemArt scenario={widget.scenario} role="first" {item} size="2.1rem" seed={5 + i} />
						<span>{item.short}</span>
					</div>
				{/each}
			</div>
			<span class="times">×</span>
			<div class="group-row">
				{#each second as item, i (item.id)}
					<div class="group-pill">
						<ItemArt scenario={widget.scenario} role="second" {item} size="2.1rem" seed={15 + i} />
						<span>{item.short}</span>
					</div>
				{/each}
			</div>
		</div>
		<p class="equation">{widget.a} × {widget.b} = {total}</p>
		<p class="caption">{widget.a} grupos de {widget.b}: <strong>{plural(total, s.resultOne, s.resultMany)}</strong></p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.8cqb, 0.75rem);
		width: 100%;
	}
	.list-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.45rem;
		max-width: 34rem;
	}
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		border: 2px solid var(--ink);
		border-radius: 10px;
		padding: 0.35rem 0.5rem;
		background: #fffdf6;
	}
	.card.dup {
		background: #ffe27a;
		outline: 2.5px dashed var(--ink);
	}
	.badge {
		font-size: 0.65rem;
		font-weight: 800;
		color: var(--ink);
		margin-top: 0.1rem;
	}
	.mul-box {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		width: 100%;
		max-width: 36rem;
	}
	.group-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem;
	}
	.group-pill {
		display: flex;
		flex-direction: column;
		align-items: center;
		border: 2px solid var(--ink);
		border-radius: 10px;
		padding: 0.25rem 0.45rem;
		background: #fffdf6;
		font-size: 0.78rem;
		font-weight: 700;
	}
	.times {
		font-family: var(--digits);
		font-size: 2rem;
		font-weight: 800;
	}
	.equation {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.4rem, 6cqi, 2.2rem);
		font-weight: 800;
	}
	.caption {
		margin: 0;
		font-size: clamp(0.95rem, 3.2cqi, 1.25rem);
		text-align: center;
		color: var(--ink);
	}
</style>
