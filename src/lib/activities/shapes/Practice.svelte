<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, OBJECTS, SHAPE_NAME, shapeCode, type ShapeKind, type ShapeProblem } from '$lib/math/shapes';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import Shape from '$lib/widgets/Shape.svelte';
	import ShapeObject from '$lib/widgets/ShapeObject.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: ShapeProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const FILLS = ['#9fd4a8', '#7fb3f0', '#f5c542', '#f08a8a'];
	const size = $derived(compact ? 'min(clamp(8rem, 38cqi, 12rem), 45cqb)' : undefined);
	const choices = (kinds: ShapeKind[]) => kinds.map((k) => ({ label: SHAPE_NAME[k], value: shapeCode(k) }));
	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const seed = $derived(JSON.stringify(p).length);
</script>

<div class={['practice', { compact }]}>
	{#if p.type === 'name'}
		<Shape shape={p.shape} {seed} {size} dots={support === 'guided'} />
		<div class="choose">
			<p class="ask">¿Qué figura es?</p>
			<MultipleChoice options={choices(p.options)} bind:answer {locked} />
		</div>
	{:else if p.type === 'object'}
		<div class="picture">
			<ShapeObject object={p.object} {size} />
			<p class="ask">{OBJECTS[p.object].name}</p>
		</div>
		<div class="choose">
			<p class="ask">¿Qué forma tiene?</p>
			<MultipleChoice options={choices(p.options)} bind:answer {locked} />
		</div>
	{:else if p.type === 'count'}
		<div class="picture">
			{#if support === 'paper'}
				<p class="big">Dibuja un {SHAPE_NAME[p.shape.kind]}</p>
			{:else if support === 'guided'}
				{#key p}
					<Shape shape={p.shape} {seed} mark={p.what} size="min(clamp(15rem, 40cqi, 19rem), 80cqb)" />
				{/key}
			{:else}
				<Shape shape={p.shape} {seed} {size} />
			{/if}
			<p class="ask">¿Cuántos {p.what === 'lados' ? 'lados' : 'vértices'} tiene?</p>
		</div>
		<NumberEntry {note} text="" maxLength={1} bind:answer {locked} />
	{:else}
		<p class="ask wide">¿Cuál es distinta?</p>
		<div class="odd" role="radiogroup" aria-label="¿Cuál es distinta?">
			{#each p.shapes as d, i (i)}
				<button
					class={['btn pick', { picked: answer === i, right: reveal && answerOf(p) === i }]}
					role="radio"
					aria-checked={answer === i}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<Shape shape={d} seed={seed + i} fill={FILLS[i]} size="100%" />
				</button>
			{/each}
		</div>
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
		column-gap: 1rem;
	}
	.picture,
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.ask {
		margin: 0;
		font-size: 1.4rem;
		text-align: center;
	}
	.wide {
		flex-basis: 100%;
	}
	.big {
		margin: 0;
		font-size: clamp(1.6rem, 7cqi, 2.4rem);
		font-weight: 700;
	}
	.choose :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.3rem, 5cqi, 1.8rem);
		min-width: 6.5em;
	}
	.odd {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
		width: min(100%, 44rem);
	}
	@container (max-width: 560px) {
		.odd {
			grid-template-columns: repeat(2, 1fr);
			width: min(100%, 24rem);
		}
	}
	.pick {
		padding: 0.75rem;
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
</style>
