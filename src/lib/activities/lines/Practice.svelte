<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, CLOSURES, drawOptions, LINE_KINDS, LINE_OBJECTS, RELATIONS, type LinesProblem } from '$lib/math/lines';
	import Icon from '$lib/widgets/Icon.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import { isMasc, relWord } from './activity';
	import Picture from './Picture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: LinesProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
	const size = $derived(compact ? 'min(clamp(8rem, 34cqi, 12rem), 30cqb)' : 'min(clamp(10rem, 44cqi, 20rem), 70cqb)');
	const KINDS = LINE_KINDS.map((k, i) => ({ label: cap(k), value: i }));
	const CLOSED = CLOSURES.map((k, i) => ({ label: cap(k), value: i }));
	const rels = $derived(RELATIONS.map((r, i) => ({ label: cap(relWord(r, isMasc(p))), value: i })));
	const ask = $derived.by(() => {
		switch (p.type) {
			case 'kind':
				return '¿Cómo es esta línea?';
			case 'closure':
				return '¿Es abierta o cerrada?';
			case 'pair':
				return '¿Cómo son estas dos líneas?';
			case 'shape':
				return '¿Cómo son los lados a y b?';
			case 'object':
				return `¿Cómo son ${LINE_OBJECTS[p.object].parts}?`;
			case 'draw':
				return '¿Cuántos cuadritos hay entre tus dos rayas?';
			case 'pick':
				return p.target === 'secantes' ? '¿Qué dos líneas no son ni paralelas ni perpendiculares?' : `¿Qué dos líneas son ${relWord(p.target)}?`;
		}
	});
	const seed = $derived(JSON.stringify(p).length);
</script>

<div class={['practice', { compact }]}>
	{#if p.type === 'pick'}
		<p class="ask">{ask}</p>
		<div class="pick" role="radiogroup" aria-label={ask}>
			{#each p.pairs as pair, i (i)}
				<button
					class={['btn option', { picked: answer === i, right: reveal && answerOf(p) === i }]}
					role="radio"
					aria-checked={answer === i}
					aria-label={`Pareja ${i + 1}`}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<Picture {pair} seed={seed + i} clue={reveal && answerOf(p) === i} size="100%" />
				</button>
			{/each}
		</div>
	{:else}
		<div class="picture">
			{#if p.type === 'object'}
				<Icon id={p.object} size={compact ? 'min(clamp(6rem, 28cqi, 9rem), 26cqb)' : 'min(clamp(7rem, 32cqi, 11rem), 45cqb)'} {seed} />
				<p class="ask">{cap(LINE_OBJECTS[p.object].name)}</p>
			{:else if p.type === 'kind' || p.type === 'closure'}
				<Picture line={p.line} {seed} {size} />
			{:else if p.type === 'draw'}
				<Picture draw={p} grid {seed} {size} />
			{:else if p.type === 'pair'}
				<Picture pair={p.pair} grid={p.grid} clue={reveal} {seed} {size} />
			{:else}
				<Picture shape={p.shape} sides={p.sides} clue={reveal} {seed} {size} />
			{/if}
		</div>
		<div class="choose">
			<p class="ask">{ask}</p>
			{#if p.type === 'kind'}
				<MultipleChoice options={KINDS} bind:answer {locked} />
			{:else if p.type === 'closure'}
				<MultipleChoice options={CLOSED} bind:answer {locked} />
			{:else if p.type === 'draw'}
				<MultipleChoice options={drawOptions(p).map((n) => ({ label: String(n), value: n }))} bind:answer {locked} />
			{:else}
				<MultipleChoice options={rels} bind:answer {locked} />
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
	.practice:has(.pick) {
		grid-template-columns: 1fr;
		justify-items: center;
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
		flex: 1 1 8em;
		font-family: inherit;
		font-size: clamp(1.1rem, 4cqi, 1.5rem);
		padding-block: 0.35rem;
		min-height: 44px;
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
		width: min(100%, 42rem, 75cqb * 3);
	}
	.option {
		padding: 0.5rem;
		min-height: 44px;
		aspect-ratio: 1;
		display: grid;
		place-items: center;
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
		.choose .ask,
		.practice > .ask {
			display: none;
		}
		.practice {
			gap: 0.75rem 1.5rem;
		}
		.picture .ask {
			font-size: 1rem;
		}
		.choose :global(.choice) {
			font-size: 1.1rem;
			padding-block: 0.2rem;
		}
	}
</style>
