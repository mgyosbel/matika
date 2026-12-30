<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, askedTile, numberTerms, shapeSeries, type PatternProblem } from '$lib/math/patterns';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import NumberTiles from '$lib/widgets/NumberTiles.svelte';
	import { signed } from '$lib/math/format';
	import { ORDINAL, tilesName } from './activity';
	import Tiles from './Tiles.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: PatternProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const group = $derived('core' in p ? p.core.length : 1);
	const size = $derived(compact ? 3.5 : 5);
	const c = $derived(answerOf(p));
</script>

<div class={['practice', { compact }]}>
	{#if p.type === 'shape-next' || p.type === 'shape-missing'}
		<Tiles
			tiles={p.type === 'shape-next' ? [...shapeSeries(p), reveal ? askedTile(p) : null] : shapeSeries(p).map((t) => t ?? (reveal ? askedTile(p) : null))}
			{group}
			cut={support === 'guided'}
			{size}
		/>
		<p class="ask wide">{p.type === 'shape-next' ? '¿Qué figura va después?' : '¿Qué figura falta?'}</p>
		<div class="options" role="radiogroup" aria-label="Elige la figura">
			{#each p.options as t, i (i)}
				<button
					class={['btn pick', { picked: answer === i, right: reveal && answerOf(p) === i }]}
					role="radio"
					aria-checked={answer === i}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<Tiles tiles={[t]} size={compact ? 3.5 : 4.5} />
				</button>
			{/each}
		</div>
	{:else if p.type === 'shape-count'}
		<div class="picture">
			<p class="ask">El trozo que se repite:</p>
			<Tiles tiles={p.core} {size} />
			<p class="ask">¿Cuántos {tilesName(p.target)} hay en tus {p.length} figuras?</p>
		</div>
		<NumberEntry {note} text="" maxLength={2} bind:answer {locked} />
	{:else if p.type === 'rule'}
		<NumberTiles items={numberTerms(p)} hop={reveal ? p.step : undefined} />
		<div class="choose">
			<p class="ask">¿De cuánto en cuánto va?</p>
			<MultipleChoice options={p.options.map((o) => ({ label: signed(o), value: o }))} bind:answer {locked} />
		</div>
	{:else}
		<div class="picture">
			{#if p.type === 'number-next'}
				<NumberTiles items={p.ahead === 1 ? [...numberTerms(p), reveal ? c : null] : numberTerms(p)} hop={support === 'guided' ? p.step : undefined} />
				{#if p.ahead > 1}
					<p class="ask">Escribe los {p.ahead} números siguientes. ¿Cuál es el {ORDINAL[p.ahead]}?</p>
				{/if}
			{:else}
				<NumberTiles items={numberTerms(p).map((n) => n ?? (reveal ? c : null))} hop={support === 'guided' ? p.step : undefined} />
			{/if}
		</div>
		<NumberEntry {note} text="" maxLength={3} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1.5rem 2rem;
	}
	.practice.compact {
		gap: 1rem;
	}
	.picture,
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.practice > :global(.row) {
		flex-basis: 100%;
	}
	.ask {
		margin: 0;
		font-size: 1.4rem;
		text-align: center;
	}
	.wide {
		flex-basis: 100%;
	}
	.options {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
	}
	.pick {
		padding: 0.5rem;
		min-width: 44px;
		min-height: 44px;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.right {
		outline: 4px solid var(--good);
	}
	.choose :global(.choice) {
		min-width: 3.5em;
	}
</style>
