<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, CONTEXT_LABEL, optionsFor, ROMAN_VALUE, toRoman, type RomanProblem } from '$lib/math/roman';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { askOf } from './activity';
	import RomanChart from './RomanChart.svelte';
	import RomanPad from './RomanPad.svelte';
	import RomanPlaque from './RomanPlaque.svelte';
	import StringChoice from './StringChoice.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		showAsk = false
	}: {
		problem: RomanProblem;
		support: Support;
		answer?: string | null;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
	} = $props();

	let numAnswer = $state<number | null>(null);

	// Sync NumberEntry numeric binding into string answer for read / context:read problems.
	$effect(() => {
		if (p.type === 'read' || (p.type === 'context' && p.ask === 'read')) {
			answer = numAnswer === null ? null : String(numAnswer);
		}
	});

	const guided = $derived(support === 'guided');
	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const options = $derived(optionsFor(p));
	const correctValue = $derived(reveal ? answerOf(p) : undefined);
</script>

<div class="practice">
	<div class="picture">
		{#if guided && p.type !== 'symbol'}
			<RomanChart />
		{/if}
		{#if p.type === 'symbol'}
			<RomanPlaque text={p.dir === 'toValue' ? p.symbol : String(ROMAN_VALUE[p.symbol])} roman={p.dir === 'toValue'} seed={p.symbol.charCodeAt(0)} />
		{:else if p.type === 'read'}
			<RomanPlaque text={toRoman(p.n)} seed={p.n} />
		{:else if p.type === 'write'}
			<RomanPlaque text={String(p.n)} roman={false} seed={p.n} />
		{:else if p.type === 'valid'}
			<RomanPlaque text={String(p.n)} roman={false} seed={p.n} />
		{:else}
			<RomanPlaque
				label={CONTEXT_LABEL[p.context]}
				text={p.ask === 'write' ? String(p.n) : toRoman(p.n)}
				roman={p.ask !== 'write'}
				seed={p.n + (p.context === 'siglo' ? 1000 : 2000)}
			/>
		{/if}
		{#if reveal && (p.type === 'read' || p.type === 'write' || p.type === 'context')}
			<p class="answer-reveal">{toRoman(p.n)} = {p.n}</p>
		{/if}
	</div>

	<div class="controls">
		{#if showAsk}<p class="ask">{askOf(p)}</p>{/if}
		{#if p.type === 'symbol'}
			<StringChoice {options} bind:answer {locked} serif={p.dir === 'toSymbol'} ariaLabel={askOf(p)} {correctValue} />
		{:else if p.type === 'valid'}
			<StringChoice {options} bind:answer {locked} serif ariaLabel={askOf(p)} {correctValue} />
		{:else if p.type === 'context' && p.ask === 'say'}
			<StringChoice {options} bind:answer {locked} ariaLabel={askOf(p)} {correctValue} />
		{:else if p.type === 'read' || (p.type === 'context' && p.ask === 'read')}
			<NumberEntry {note} text="=" maxLength={4} bind:answer={numAnswer} {locked} />
		{:else}
			<RomanPad {note} bind:answer {locked} />
		{/if}
	</div>
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2.5cqb, 1.2rem) clamp(0.75rem, 2.5cqi, 1.8rem);
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.8cqb, 0.8rem);
		flex: 1 1 12rem;
		min-width: 0;
		max-width: 28rem;
	}
	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		flex: 1 1 14rem;
		min-width: 0;
	}
	.ask {
		margin: 0;
		font-size: clamp(1rem, 3.6cqi, 1.35rem);
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
	.answer-reveal {
		margin: 0;
		font-family: var(--digits);
		font-size: 1.2rem;
		font-weight: 700;
		color: var(--good);
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.35rem 0.9rem;
		}
		.picture {
			gap: 0.25rem;
		}
		.controls {
			flex: 1 1 auto;
		}
	}
</style>
