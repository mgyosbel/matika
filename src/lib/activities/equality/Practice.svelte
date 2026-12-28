<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, sides, storyText, type EqProblem, type Term } from '$lib/math/equality';
	import Equation from '$lib/widgets/Equation.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import Balance from './Balance.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: EqProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const c = $derived(answerOf(p));
	const [left, right] = $derived(sides(p));
	const tf = $derived(p.type === 'true-false');
	const OPTIONS = [
		{ label: 'Verdadera', value: 1 },
		{ label: 'Falsa', value: 0 }
	];
	/** A story's equality is the support: shown only when guided. */
	const showEquation = $derived(p.type !== 'story' || support === 'guided');
	const sign = (op: '+' | '-') => (op === '+' ? '+' : '−');
</script>

{#snippet term(t: Term | undefined)}
	{#if t === null}<span class="q">{reveal ? c : '?'}</span>{:else}{t}{/if}
{/snippet}

<div class="practice">
	<div class={['picture', { told: p.type === 'story' }]}>
		{#if p.type === 'story'}<p class="story">{storyText(p)}</p>{/if}
		{#if support === 'guided'}<Balance {left} {right} hole={reveal && !tf ? c : null} />{/if}
		{#if showEquation}
			<Equation>
				{#each [left, right] as s, i (i)}{#if i}{' = '}{/if}{@render term(s.a)}{#if s.op}{` ${sign(s.op)} `}{@render term(s.b)}{/if}{/each}
			</Equation>
		{/if}
		{#if tf && reveal}<p class="verdict">Es {c ? 'verdadera' : 'falsa'}.</p>{/if}
	</div>

	{#if tf}
		<div class="choice">
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice options={OPTIONS} bind:answer {locked} />
		</div>
	{:else}
		<NumberEntry {note} text="" maxLength={2} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 2rem;
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 1 1 18rem;
		min-width: 0;
		max-width: 36rem;
	}
	/* A story's text takes room: a smaller balanza. */
	.told :global(.balance) {
		max-height: 32cqb;
	}
	.story {
		margin: 0;
		font-size: clamp(1.1rem, 5cqi, 1.5rem);
		line-height: 1.4;
		max-width: 32rem;
		text-align: center;
	}
	.choice {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.choice :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.3rem, 5cqi, 1.8rem);
		min-height: 44px;
	}
	.note,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: 1.2rem;
	}
</style>
