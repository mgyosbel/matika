<script lang="ts">
	import {
		checkPairList,
		enumeratePairs,
		itemsOf,
		pairKey,
		SCENARIOS,
		type CombinationsWork,
		type Pair,
		type ScenarioId
	} from '$lib/math/combinations';
	import { describePair } from './activity';
	import ItemArt from './ItemArt.svelte';
	import PairBadge from './PairBadge.svelte';

	/**
	 * Tap-to-build list Widget: the Learner picks one item from the first group and one from the
	 * second to build each distinct pair. Already-made pairs stay visible (and are highlighted if tapped again).
	 */
	let {
		scenario,
		a,
		b,
		work = $bindable({ built: [], pickA: null }),
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		scenario: ScenarioId;
		a: number;
		b: number;
		work?: CombinationsWork;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const first = $derived(itemsOf(scenario, 'first', a));
	const second = $derived(itemsOf(scenario, 'second', b));
	const s = $derived(SCENARIOS[scenario]);
	const expected = $derived(enumeratePairs(first, second));
	const builtKeys = $derived(new Set(work.built.map(pairKey)));
	const status = $derived(checkPairList(work.built, first, second));
	const shownPairs = $derived<Pair[]>(reveal ? expected : work.built);

	let dupKey = $state<string | null>(null);
	let dupNotice = $state('');

	$effect(() => {
		answer = work.built.length > 0 ? work.built.length : null;
	});

	function pickFirst(id: string) {
		if (locked) return;
		dupKey = null;
		dupNotice = '';
		work = { ...work, pickA: work.pickA === id ? null : id };
	}

	function pickSecond(id: string) {
		if (locked || work.pickA === null) return;
		const pair: Pair = [work.pickA, id];
		const k = pairKey(pair);
		if (builtKeys.has(k)) {
			dupKey = k;
			dupNotice = `¡${s.resultFem ? 'Esa' : 'Ese'} ${s.resultOne} ya está ${s.resultFem ? 'hecha' : 'hecho'}!`;
			return;
		}
		dupKey = null;
		dupNotice = '';
		work = { built: [...work.built, pair], pickA: null };
	}

	function removePair(index: number) {
		if (locked) return;
		dupKey = null;
		dupNotice = '';
		const next = work.built.filter((_, i) => i !== index);
		work = { ...work, built: next };
	}
</script>

<div class="builder">
	<div class="pickers">
		<div class="row-group" role="group" aria-label="Elegir {s.firstOne}">
			<span class="group-title">1. {s.firstOne[0].toUpperCase()}{s.firstOne.slice(1)}</span>
			<div class="items">
				{#each first as item, i (item.id)}
					{@const active = work.pickA === item.id}
					<button
						type="button"
						class="btn pick"
						class:active
						aria-pressed={active}
						disabled={locked}
						onclick={() => pickFirst(item.id)}
					>
						<ItemArt {scenario} role="first" {item} size="1.8rem" seed={3 + i} />
						<span class="pick-label">{item.short}</span>
					</button>
				{/each}
			</div>
		</div>

		<div class="row-group" role="group" aria-label="Elegir {s.secondOne}">
			<span class="group-title">2. {s.secondOne[0].toUpperCase()}{s.secondOne.slice(1)}</span>
			<div class="items">
				{#each second as item, i (item.id)}
					{@const key = work.pickA ? pairKey([work.pickA, item.id]) : null}
					{@const already = key !== null && builtKeys.has(key)}
					<button
						type="button"
						class="btn pick"
						class:already
						disabled={locked || work.pickA === null}
						onclick={() => pickSecond(item.id)}
					>
						<ItemArt {scenario} role="second" {item} size="1.8rem" seed={13 + i} />
						<span class="pick-label">{item.short}{already ? ' ✓' : ''}</span>
					</button>
				{/each}
			</div>
		</div>
	</div>

	<div class="made-area">
		<div class="made-head">
			<strong>{s.resultFem ? 'Hechas' : 'Hechos'}: {work.built.length}</strong>
			{#if dupNotice}<span class="dup-note">{dupNotice}</span>{:else if reveal && status.missing.length > 0}<span class="miss-note">Faltaban {status.missing.length}</span>{/if}
		</div>
		<div class="made-grid">
			{#each shownPairs as pair, i (pairKey(pair) + '-' + i)}
				{@const k = pairKey(pair)}
				{@const isNew = reveal && !builtKeys.has(k)}
				{@const isDup = dupKey === k}
				{#if locked}
					<div class="chip" class:is-new={isNew} class:is-dup={isDup}>
						<PairBadge {scenario} {pair} size="1.35rem" compact={false} />
					</div>
				{:else}
					<button
						type="button"
						class="chip removable"
						class:is-dup={isDup}
						aria-label="Quitar {describePair(scenario, pair[0], pair[1])}"
						onclick={() => removePair(i)}
					>
						<PairBadge {scenario} {pair} size="1.35rem" compact={false} />
					</button>
				{/if}
			{/each}
			{#if shownPairs.length === 0}
				<p class="empty">Elige {s.firstFem ? 'una' : 'un'} {s.firstOne} y {s.secondFem ? 'una' : 'un'} {s.secondOne} para añadir {s.resultFem ? 'la primera' : 'el primero'}.</p>
			{/if}
		</div>
	</div>
</div>

<style>
	.builder {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 1.8cqb, 0.85rem);
		width: 100%;
		max-width: 44rem;
	}
	.pickers {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: clamp(0.4rem, 1.8cqi, 1.2rem);
		width: 100%;
	}
	.row-group {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.group-title {
		font-size: clamp(0.82rem, 2.5cqi, 1rem);
		font-weight: 800;
		color: var(--pencil);
	}
	.items {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem;
	}
	.pick {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.1rem;
		min-width: 56px;
		min-height: 56px;
		padding: 0.25rem 0.45rem;
		background: #fffdf6;
	}
	.pick.active {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 1px;
	}
	.pick.already {
		background: #e5eff9;
		border-style: dashed;
	}
	.pick-label {
		font-size: 0.72rem;
		font-weight: 700;
		line-height: 1;
	}
	.made-area {
		width: 100%;
		border: 2px dashed var(--ink);
		border-radius: 10px;
		padding: clamp(0.3rem, 1.3cqb, 0.6rem) clamp(0.4rem, 1.5cqi, 0.75rem);
		background: rgba(255, 253, 246, 0.8);
	}
	.made-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.3rem;
		font-size: clamp(0.85rem, 2.6cqi, 1rem);
	}
	.dup-note {
		font-weight: 800;
		color: #9a3412;
	}
	.miss-note {
		font-weight: 800;
		color: #1d4ed8;
	}
	.made-grid {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 2px solid var(--ink);
		border-radius: 8px;
		background: #fff;
		padding: 0.2rem 0.35rem;
		min-height: 44px;
		min-width: 44px;
	}
	.chip.removable {
		cursor: pointer;
		font: inherit;
	}
	.chip.is-dup {
		background: #ffe27a;
		outline: 3px solid var(--ink);
	}
	.chip.is-new {
		background: #e5eff9;
		border-style: dashed;
	}
	.empty {
		margin: 0.2rem 0;
		color: var(--pencil);
		font-size: 0.9rem;
		text-align: center;
	}
	@media (max-height: 500px) {
		.builder {
			gap: 0.3rem;
		}
		.pick {
			min-width: 48px;
			min-height: 48px;
			padding: 0.15rem 0.3rem;
		}
		.made-area {
			padding: 0.22rem 0.35rem;
		}
	}
</style>
