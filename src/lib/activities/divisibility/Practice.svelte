<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import type { DivisibilityAnswer, DivisibilityProblem } from '$lib/math/divisibility';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { choicesOf, questionOf } from './activity';
	import Picker from './Picker.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		locked = false
	}: {
		problem: DivisibilityProblem;
		support: Support;
		answer?: DivisibilityAnswer | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const one = () => (typeof answer === 'number' ? answer : null);
	const many = () => (Array.isArray(answer) ? answer : null);
	const set = (v: DivisibilityAnswer | null) => (answer = v);
</script>

<div class={['practice', p.type]}>
	<div class="picture">
		{#if note && p.type !== 'count'}<p class="note">{note}</p>{/if}
		<p class="question">{questionOf(p)}</p>
	</div>
	{#if p.type === 'pick'}
		<Picker options={p.options} bind:answer={many, set} {locked} />
	{:else if p.type === 'count'}
		<NumberEntry {note} text="" maxLength={2} bind:answer={one, set} {locked} />
	{:else}
		<MultipleChoice options={choicesOf(p)} bind:answer={one, set} {locked} tick />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 3cqi, 1.5rem) 2rem;
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 1 1 14rem;
		min-width: 0;
		max-width: 32rem;
	}
	.question {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.4rem, 6cqi, 2.2rem);
		font-weight: 700;
		line-height: 1.3;
		text-align: center;
	}
	.note {
		margin: 0;
		font-size: 1rem;
		font-style: italic;
	}
	.prime :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.2rem, 5cqi, 1.6rem);
	}
	.relation :global(.choice),
	.prime :global(.choice) {
		min-width: 5em;
		min-height: 56px;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.5rem 1rem;
		}
		.picture {
			flex-basis: 9rem;
		}
		.question {
			font-size: 1.3rem;
		}
		.relation :global(.choice),
		.prime :global(.choice) {
			min-height: 48px;
			font-size: 1.3rem;
		}
	}
</style>
