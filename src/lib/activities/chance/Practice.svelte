<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, bagText, CLASS_WORDS, COLOURS, EVENTS, IMPOSIBLE, POSIBLE, SEGURO, type ChanceProblem } from '$lib/math/chance';
	import Icon from '$lib/widgets/Icon.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { questionOf } from './activity';
	import Bag from './Bag.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: ChanceProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const c = $derived(answerOf(p));
	const CLASSES = [
		{ label: 'Seguro', value: SEGURO },
		{ label: 'Posible', value: POSIBLE },
		{ label: 'Imposible', value: IMPOSIBLE }
	];
	const options = $derived(
		p.type === 'compare' ? p.pair.map((col) => ({ label: `Bola ${col}`, value: COLOURS.indexOf(col) })) : CLASSES
	);
	const icon = $derived(p.type === 'event' ? EVENTS[p.event].icon : undefined);
	const verdict = $derived(
		p.type === 'compare' ? `Bola ${COLOURS[c]}.` : p.type === 'design' ? '' : `Es ${CLASS_WORDS[c]}.`
	);
</script>

<div class="practice">
	<div class="picture">
		{#if p.type === 'bag' || p.type === 'compare'}
			<Bag balls={p.balls} />
			{#if support === 'guided'}<p class="counts">Hay {bagText(p.balls)}.</p>{/if}
		{:else if icon}
			<Icon id={icon} size="clamp(3rem, 18cqb, 7rem)" />
		{/if}
		<p class="question">{questionOf(p)}</p>
		{#if reveal && verdict}<p class="verdict">{verdict}</p>{/if}
	</div>

	{#if p.type === 'design'}
		<NumberEntry {note} text="" maxLength={1} bind:answer {locked} />
	{:else}
		<div class="choice">
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice {options} bind:answer {locked} />
		</div>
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
		flex: 1 1 16rem;
		min-width: 0;
		max-width: 30rem;
	}
	.question {
		margin: 0;
		font-size: clamp(1.2rem, 5cqi, 1.7rem);
		font-weight: 700;
		line-height: 1.3;
		text-align: center;
	}
	.counts,
	.note,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: 1.15rem;
		text-align: center;
	}
	.choice {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.choice :global(.choices) {
		flex-direction: column;
		gap: 0.6rem;
	}
	.choice :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.2rem, 5cqi, 1.6rem);
		min-height: 48px;
		min-width: 9em;
	}
</style>
