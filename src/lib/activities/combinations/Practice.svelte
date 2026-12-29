<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import {
		answerOf,
		buildDuplicateList,
		itemsOf,
		pairKey,
		plural,
		SCENARIOS,
		type CombinationsProblem,
		type CombinationsWork
	} from '$lib/math/combinations';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { entryLabel, groupsCaption, questionOf } from './activity';
	import ComboTable from './ComboTable.svelte';
	import ItemArt from './ItemArt.svelte';
	import ListBuilder from './ListBuilder.svelte';
	import PairBadge from './PairBadge.svelte';
	import TreeDiagram from './TreeDiagram.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		work = $bindable({ built: [], pickA: null }),
		reveal = false,
		locked = false
	}: {
		problem: CombinationsProblem;
		support: Support;
		answer?: number | null;
		work?: CombinationsWork;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const s = $derived(SCENARIOS[p.scenario]);
	const first = $derived(itemsOf(p.scenario, 'first', p.a));
	const second = $derived(itemsOf(p.scenario, 'second', p.b));
	const total = $derived(answerOf(p));
	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const dupList = $derived(
		p.type === 'count-list' ? buildDuplicateList(first, second, p.dupIndex, p.seed) : null
	);
	const dupKey = $derived(dupList ? pairKey(dupList.duplicate) : null);
	const artSize = $derived(p.b >= 5 ? '1.55rem' : '1.9rem');
</script>

<div class="practice">
	{#if p.type === 'build'}
		<div class="build-col">
			<p class="question">{questionOf(p)}</p>
			<ListBuilder scenario={p.scenario} a={p.a} b={p.b} bind:work bind:answer {reveal} {locked} />
		</div>
	{:else}
		<div class="picture">
			<p class="question">{questionOf(p)}</p>

			{#if p.type === 'count-list' && dupList}
				<div class="list-grid">
					{#each dupList.list as pair, i (pairKey(pair) + '-' + i)}
						{@const isDup = reveal && dupKey === pairKey(pair)}
						<div class="list-card" class:dup={isDup}>
							<PairBadge scenario={p.scenario} {pair} size="1.45rem" />
							{#if isDup}<span class="dup-tag">{s.resultFem ? 'Repetida' : 'Repetido'}</span>{/if}
						</div>
					{/each}
				</div>
			{:else if p.type === 'table'}
				<ComboTable
					scenario={p.scenario}
					a={p.a}
					b={p.b}
					showRowTotals={support === 'guided' || reveal}
				/>
				{#if support === 'guided'}
					<p class="hint-line">{groupsCaption(p)}</p>
				{/if}
			{:else if p.type === 'tree'}
				<TreeDiagram
					scenario={p.scenario}
					a={p.a}
					b={p.b}
					showCounts={support === 'guided'}
					{reveal}
				/>
				{#if support === 'guided'}
					<p class="hint-line">{groupsCaption(p)}</p>
				{/if}
			{:else}
				<div class="groups-summary">
					<div class="summary-group">
						<span class="summary-title">{s.orderedSameSet ? plural(p.a, 'sabor', 'sabores') + ' (abajo)' : plural(p.a, s.firstOne, s.firstMany)}</span>
						<div class="summary-items">
							{#each first as item, i (item.id)}
								<div class="summary-chip">
									<ItemArt scenario={p.scenario} role="first" {item} size={artSize} seed={4 + i} />
									<span>{item.short}</span>
								</div>
							{/each}
						</div>
					</div>
					{#if support === 'guided'}
						<span class="times-sign">×</span>
					{/if}
					<div class="summary-group">
						<span class="summary-title">{s.orderedSameSet ? plural(p.b, 'sabor', 'sabores') + ' (arriba)' : plural(p.b, s.secondOne, s.secondMany)}</span>
						<div class="summary-items">
							{#each second as item, i (item.id)}
								<div class="summary-chip">
									<ItemArt scenario={p.scenario} role="second" {item} size={artSize} seed={14 + i} />
									<span>{item.short}</span>
								</div>
							{/each}
						</div>
					</div>
				</div>
				{#if support === 'guided'}
					<p class="hint-line">{p.a} × {p.b}</p>
				{/if}
			{/if}

			{#if reveal}
				<p class="verdict">{p.a} × {p.b} = {total}</p>
			{/if}
		</div>

		<NumberEntry {note} text={entryLabel(p)} maxLength={2} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2.2cqb, 1rem) 1.5rem;
		width: 100%;
	}
	.build-col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.5cqb, 0.7rem);
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.25rem, 1.2cqb, 0.6rem);
		flex: 1 1 20rem;
		min-width: 0;
		max-width: 36rem;
	}
	.question {
		margin: 0;
		font-size: clamp(0.88rem, 2.8cqi, 1.18rem);
		font-weight: 700;
		line-height: 1.2;
		text-align: center;
	}
	.hint-line,
	.verdict {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(0.9rem, 3cqi, 1.15rem);
		font-weight: 800;
		color: var(--pencil);
		text-align: center;
	}
	.list-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, auto));
		justify-content: center;
		gap: 0.35rem;
		max-width: 34rem;
	}
	.list-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		border: 2px solid var(--ink);
		border-radius: 8px;
		padding: 0.2rem 0.4rem;
		background: #fffdf6;
	}
	.list-card.dup {
		background: #ffe27a;
		outline: 2.5px dashed var(--ink);
	}
	.dup-tag {
		font-size: 0.62rem;
		font-weight: 800;
	}
	.groups-summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.3rem, 1.4cqb, 0.6rem) clamp(0.5rem, 2cqi, 1rem);
		width: 100%;
	}
	.summary-group {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
	}
	.summary-title {
		font-size: clamp(0.75rem, 2.3cqi, 0.9rem);
		font-weight: 800;
		color: var(--pencil);
	}
	.summary-items {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.25rem;
	}
	.summary-chip {
		display: flex;
		flex-direction: column;
		align-items: center;
		border: 1.8px solid var(--ink);
		border-radius: 8px;
		padding: 0.16rem 0.28rem;
		background: #fffdf6;
		font-size: 0.66rem;
		font-weight: 700;
		line-height: 1.05;
	}
	.times-sign {
		font-family: var(--digits);
		font-size: clamp(1.3rem, 4cqi, 1.9rem);
		font-weight: 800;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.practice {
			gap: 0.35rem 1rem;
		}
		.picture {
			flex-basis: 100%;
			gap: 0.2rem;
		}
		.question {
			font-size: 0.86rem;
		}
		.list-grid {
			grid-template-columns: repeat(3, minmax(0, auto));
			gap: 0.25rem;
		}
	}
	@media (max-height: 500px) {
		.question {
			font-size: 0.9rem;
		}
		.list-card {
			padding: 0.14rem 0.22rem;
		}
		.summary-chip {
			padding: 0.12rem 0.22rem;
			font-size: 0.6rem;
		}
	}
</style>
