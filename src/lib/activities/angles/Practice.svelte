<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { ANGLE_KINDS, ANGLE_OBJECTS, answerOf, type AnglesProblem } from '$lib/math/angles';
	import Icon from '$lib/widgets/Icon.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import { angleName } from './activity';
	import Picture from './Picture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: AnglesProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
	const size = $derived(compact ? 'min(clamp(8rem, 34cqi, 12rem), 30cqb)' : 'min(clamp(10rem, 44cqi, 20rem), 70cqb)');
	const KINDS = ANGLE_KINDS.map((k, i) => ({ label: cap(k), value: i }));
	const ask = $derived.by(() => {
		switch (p.type) {
			case 'classify':
				return '¿Qué ángulo es?';
			case 'shape':
				return '¿Qué ángulo es el marcado?';
			case 'object':
				return `¿Qué ángulo forman ${ANGLE_OBJECTS[p.object].parts}?`;
			case 'compare':
				return '¿Qué ángulo es mayor?';
			case 'pick':
				return `¿Cuál es el ${angleName(p.target)}?`;
		}
	});
	const seed = $derived(JSON.stringify(p).length);
</script>

<div class={['practice', { compact }]}>
	{#if p.type === 'pick' || p.type === 'compare'}
		<p class="ask">{ask}</p>
		<div class={['pick', { two: p.type === 'compare' }]} role="radiogroup" aria-label={ask}>
			{#each p.angles as angle, i (i)}
				<button
					class={['btn option', { picked: answer === i, right: reveal && answerOf(p) === i }]}
					role="radio"
					aria-checked={answer === i}
					aria-label={`Ángulo ${i + 1}`}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<span class="num" aria-hidden="true">{i + 1}</span>
					<Picture {angle} seed={seed + i} clue={reveal && answerOf(p) === i} size="100%" />
				</button>
			{/each}
		</div>
		{#if p.type === 'compare'}
			<div class="equal">
				<MultipleChoice options={[{ label: 'Son iguales', value: 2 }]} bind:answer {locked} />
			</div>
		{/if}
	{:else}
		<div class="picture">
			{#if p.type === 'object'}
				<Icon id={p.object} size={compact ? 'min(clamp(6rem, 28cqi, 9rem), 26cqb)' : 'min(clamp(7rem, 32cqi, 11rem), 45cqb)'} {seed} />
				<p class="ask">{cap(ANGLE_OBJECTS[p.object].name)}</p>
			{:else if p.type === 'classify'}
				<Picture angle={p.angle} clue={reveal} {seed} {size} />
			{:else}
				<Picture shape={p.shape} corner={p.corner} clue={reveal} {seed} {size} />
			{/if}
		</div>
		<div class="choose">
			<p class="ask">{ask}</p>
			<MultipleChoice options={KINDS} bind:answer {locked} />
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
	.choose :global(.choice),
	.equal :global(.choice) {
		flex: 1 1 6em;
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
		width: min(100%, 42rem, 70cqb * 3);
	}
	.pick.two {
		grid-template-columns: repeat(2, 1fr);
		width: min(100%, 32rem, (100cqb - 8rem) * 2);
	}
	.option {
		position: relative;
		padding: 0.5rem;
		min-height: 44px;
		aspect-ratio: 1;
		display: grid;
		place-items: center;
	}
	.num {
		position: absolute;
		top: 0.2rem;
		left: 0.4rem;
		font-family: var(--digits);
		font-size: 1rem;
	}
	.picked {
		background: #ffe27a;
		outline: 3px dashed var(--ink);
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
		.choose :global(.choice),
		.equal :global(.choice) {
			font-size: 1.1rem;
			padding-block: 0.2rem;
		}
	}
</style>
