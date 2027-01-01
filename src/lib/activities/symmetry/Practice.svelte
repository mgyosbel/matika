<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import {
		answerOf,
		cellsOf,
		completeOptions,
		COUNT_OPTIONS,
		GRID,
		maskOf,
		motionCells,
		moveWords,
		symmetryAxes,
		type SymmetryProblem
	} from '$lib/math/symmetry';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import { cap, figureName } from './activity';
	import Paper from './Paper.svelte';
	import Picture from './Picture.svelte';
	import TapPaper from './TapPaper.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: SymmetryProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const size = $derived(compact ? 'min(clamp(9rem, 38cqi, 15rem), 55cqb)' : 'min(clamp(10rem, 44cqi, 20rem), 70cqb)');
	const YES_NO = [
		{ label: 'Sí', value: 0 },
		{ label: 'No', value: 1 }
	];
	const ask = $derived.by(() => {
		switch (p.type) {
			case 'fold':
				return '¿Es la raya de puntos un eje de simetría?';
			case 'count':
				return '¿Cuántos ejes de simetría tiene?';
			case 'complete':
				return 'Toca los cuadros que completan la figura al otro lado de la raya.';
			case 'draw':
				return '¿Cuántos cuadros tiene la figura entera?';
			case 'slide':
				return `Mueve la figura ${moveWords(p.dx, p.dy)}. Toca los cuadros donde queda.`;
			case 'pick':
				return `¿En qué dibujo se ha deslizado ${moveWords(p.dx, p.dy)}, sin girar ni darse la vuelta?`;
		}
	});
	const seed = $derived(JSON.stringify(p).length);
	const half = GRID.cols / 2;
	const shown = $derived(p.type === 'slide' ? maskOf(p.cells) : p.type === 'complete' ? p.half : 0);
</script>

<div class={['practice', { compact }]}>
	{#if p.type === 'pick'}
		<p class="ask">{ask}</p>
		<div class="pick" role="radiogroup" aria-label={ask}>
			{#each p.options as m, i (i)}
				<button
					class={['btn option', { picked: answer === i, right: reveal && answerOf(p) === i }]}
					role="radio"
					aria-checked={answer === i}
					aria-label={`Dibujo ${i + 1}`}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<Paper ghost={p.cells} added={motionCells(p, m)} size="100%" />
					<span class="num">{i + 1}</span>
				</button>
			{/each}
		</div>
	{:else if p.type === 'complete' || p.type === 'slide'}
		<p class="ask">{ask}</p>
		<TapPaper
			given={shown}
			open={(i) => (p.type === 'complete' ? i % GRID.cols >= half : (shown & (1 << i)) === 0)}
			axis={p.type === 'complete'}
			bind:answer
			reveal={reveal ? answerOf(p) : null}
			{locked}
			label={ask}
		/>
	{:else}
		<div class="picture">
			{#if p.type === 'draw'}
				<Paper solid={cellsOf(p.half)} axis size={compact ? 'min(clamp(10rem, 40cqi, 16rem), 45cqb * 1.5)' : undefined} />
			{:else if p.type === 'fold'}
				<Picture figure={p.figure} axes={[p.axis]} folded={reveal} {seed} {size} />
				<p class="ask">{cap(figureName(p.figure))}</p>
			{:else}
				<Picture figure={{ kind: 'shape', id: p.shape }} axes={reveal ? symmetryAxes(p.shape) : []} {seed} {size} />
			{/if}
		</div>
		<div class="choose">
			<p class="ask">{ask}</p>
			{#if p.type === 'fold'}
				<MultipleChoice options={YES_NO} bind:answer {locked} />
			{:else if p.type === 'count'}
				<MultipleChoice options={COUNT_OPTIONS.map((n) => ({ label: String(n), value: n }))} bind:answer {locked} />
			{:else}
				<MultipleChoice options={completeOptions(p).map((n) => ({ label: String(n), value: n }))} bind:answer {locked} />
			{/if}
		</div>
	{/if}
</div>

<style>
	.practice {
		width: 100%;
		display: grid;
		grid-template-columns: auto minmax(0, 26rem);
		align-items: center;
		justify-content: center;
		gap: 1.5rem 2rem;
	}
	.practice:has(.pick),
	.practice:has(:global(.paper)) {
		grid-template-columns: 1fr;
		justify-items: center;
		gap: 0.75rem;
	}
	@container (max-width: 560px) {
		.practice {
			grid-template-columns: 1fr;
			justify-items: center;
		}
	}
	.practice.compact {
		column-gap: 1rem;
	}
	.picture,
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
	}
	.choose :global(.choices) {
		gap: 0.6rem;
		width: 100%;
	}
	.choose :global(.choice) {
		flex: 1 1 3em;
		font-family: inherit;
		font-size: clamp(1.1rem, 4cqi, 1.5rem);
		padding-block: 0.35rem;
		min-height: 44px;
		min-width: 44px;
	}
	.ask {
		margin: 0;
		font-size: clamp(1.1rem, 4cqi, 1.4rem);
		text-align: center;
	}
	.pick {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
		width: min(100%, 48rem, 60cqb * 3 * 1.5);
	}
	@container (max-width: 560px) {
		.pick {
			grid-template-columns: 1fr;
			width: min(100%, 16rem, 28cqb * 1.5);
			gap: 0.5rem;
		}
	}
	.option {
		padding: 0.5rem;
		min-height: 44px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.num {
		font-family: var(--digits);
		font-weight: 700;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.right {
		outline: 4px solid var(--good);
	}
	@media (max-height: 500px) {
		.choose .ask {
			display: none;
		}
		.practice {
			gap: 0.5rem 1.5rem;
		}
		.ask {
			font-size: 1rem;
		}
	}
</style>
