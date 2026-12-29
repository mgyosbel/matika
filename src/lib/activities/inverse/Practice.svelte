<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import {
		answerOf,
		checkedFact,
		claimedFact,
		factText,
		familyTotal,
		givenFact,
		inverseOpSign,
		missingParts,
		targetFact,
		type InverseProblem
	} from '$lib/math/inverse';
	import Equation from '$lib/widgets/Equation.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { promptText } from './activity';
	import FamilyTriangle from './FamilyTriangle.svelte';
	import InverseChoices from './InverseChoices.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: InverseProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const c = $derived(answerOf(p));
	const total = $derived(familyTotal(p.family, p.a, p.b));

	const VERIFY_OPTIONS = [
		{ label: 'Sí, está bien', value: 1 },
		{ label: 'No, está mal', value: 0 }
	];

	/** Vertices of the guided fact-family triangle; unknowns are `null` until reveal (no answer leak). */
	const triangle = $derived.by((): { top: number | null; left: number | null; right: number | null } => {
		switch (p.type) {
			case 'family-pick':
			case 'check-choose':
				return { top: total, left: p.a, right: p.b };
			case 'check-verify':
				return { top: total, left: p.a, right: reveal ? p.b : null };
			case 'family-fact': {
				if (p.op === '+' || p.op === '×') return { top: reveal ? total : null, left: p.a, right: p.b };
				return { top: total, left: p.a, right: reveal ? p.b : null };
			}
			case 'missing': {
				switch (p.form) {
					case 'add-left':
					case 'mul-left':
						return { top: total, left: reveal ? p.a : null, right: p.b };
					case 'add-right':
					case 'mul-right':
						return { top: total, left: p.a, right: reveal ? p.b : null };
					case 'sub-left':
					case 'div-left':
						return { top: reveal ? total : null, left: p.b, right: p.a };
					case 'sub-right':
					case 'div-right':
						return { top: total, left: reveal ? p.b : null, right: p.a };
				}
			}
		}
	});

	const choiceOptions = $derived(
		p.type === 'family-pick' || p.type === 'check-choose' ? p.options.map((o, i) => ({ label: o.label, value: i })) : VERIFY_OPTIONS
	);
	const isChoice = $derived(p.type === 'family-pick' || p.type === 'check-choose' || p.type === 'check-verify');
	const fact = $derived(p.type === 'family-fact' ? targetFact(p) : null);
	const miss = $derived(p.type === 'missing' ? missingParts(p) : null);
</script>

<div class="practice">
	<div class="picture">
		<p class="ask">{promptText(p)}</p>

		{#if support === 'guided'}
			<FamilyTriangle family={p.family} top={triangle.top} left={triangle.left} right={triangle.right} seed={total + p.a} />
		{/if}

		{#if p.type === 'family-pick'}
			<Equation>{factText(givenFact(p))}</Equation>
		{:else if p.type === 'check-choose'}
			<Equation>{factText(checkedFact(p))}</Equation>
		{:else if p.type === 'check-verify'}
			<Equation>{factText(claimedFact(p))}</Equation>
		{:else if fact}
			<Equation>{fact.left} {inverseOpSign(fact.op)} {fact.right} = <span class="q">{reveal ? c : '?'}</span></Equation>
		{:else if miss}
			<Equation>
				{#if miss.left === null}<span class="q">{reveal ? c : '?'}</span>{:else}{miss.left}{/if}
				{` ${inverseOpSign(miss.op)} `}
				{#if miss.right === null}<span class="q">{reveal ? c : '?'}</span>{:else}{miss.right}{/if}
				{` = ${miss.result}`}
			</Equation>
		{/if}

		{#if p.type === 'check-verify' && reveal}
			<p class="verdict">{c === 1 ? 'Sí, está bien.' : `No, está mal: da ${p.b}.`}</p>
		{/if}
	</div>

	{#if isChoice}
		<div class="answer-side">
			{#if note}<p class="note">{note}</p>{/if}
			<InverseChoices options={choiceOptions} correctIndex={c} bind:answer {reveal} {locked} digits={p.type !== 'check-verify'} />
		</div>
	{:else}
		<NumberEntry {note} text="" maxLength={3} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem 1.75rem;
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		flex: 1 1 16rem;
		min-width: 0;
		max-width: 32rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(1rem, 4.2cqi, 1.3rem);
		font-weight: 600;
		text-align: center;
		line-height: 1.25;
	}
	.answer-side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.45rem;
		flex: 1 1 15rem;
		min-width: 0;
	}
	.note,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: 1.05rem;
		text-align: center;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.4rem 1rem;
		}
		.picture {
			flex-basis: 12rem;
			gap: 0.25rem;
		}
		.ask {
			font-size: 0.98rem;
		}
		.note,
		.verdict {
			font-size: 0.95rem;
		}
	}
</style>
