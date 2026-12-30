<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOfMultiply, type MultiplyAnswer, type MultiplyProblem } from '$lib/math/fraction-multiply';
	import FractionText from '../fractions/FractionText.svelte';
	import Keypad from '$lib/widgets/Keypad.svelte';
	import MultiplyVisual from './MultiplyVisual.svelte';
	import { questionOf } from './activity';

	let {
		problem,
		support = 'independent',
		reveal = false,
		locked = false,
		showAsk = false,
		answer = $bindable(null)
	}: {
		problem: MultiplyProblem;
		support?: Support;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
		answer?: MultiplyAnswer | null;
	} = $props();

	let active = $state<'num' | 'den'>('num');
	let numText = $state('');
	let denText = $state('');

	$effect(() => {
		problem;
		if (answer === null) {
			numText = '';
			denText = '';
			active = 'num';
		}
	});

	function syncAnswer(nStr: string, dStr: string) {
		if (nStr === '' || dStr === '') {
			answer = null;
			return;
		}
		answer = { num: Number(nStr), den: Number(dStr) };
	}

	function pressKey(k: string) {
		if (locked || reveal) return;
		if (k === '⌫') {
			if (active === 'num') numText = numText.slice(0, -1);
			else denText = denText.slice(0, -1);
		} else {
			if (active === 'num') {
				if (numText.length < 2) numText = `${numText}${k}`;
			} else {
				if (denText.length < 2) denText = `${denText}${k}`;
			}
		}
		syncAnswer(numText, denText);
	}

	const expected = $derived(answerOfMultiply(problem));
	const isRight = $derived(reveal && answer !== null && answer.num === expected.num && answer.den === expected.den);
	const showVisual = $derived(support !== 'independent' || problem.story === null);
	const askText = $derived(questionOf(problem));
</script>

<div class="practice">
	<div class="visual-col">
		{#if showAsk && problem.story}
			<p class="ask">{askText}</p>
		{/if}
		<div class="equation" aria-live="off">
			{#if problem.type === 'whole'}
				<span class="whole">{problem.whole}</span>
				<span class="op" aria-label="por">×</span>
				<FractionText num={problem.num} den={problem.den} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
			{:else}
				<FractionText num={problem.a} den={problem.b} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
				<span class="op" aria-label="por">×</span>
				<FractionText num={problem.c} den={problem.d} size="clamp(1.2rem, 4.5cqi, 1.7rem)" />
			{/if}
			<span class="op" aria-hidden="true">=</span>
			<div class="frac-input">
				<button
					type="button"
					class={['box', { active: active === 'num' && !reveal && !locked, right: reveal && isRight, wrong: reveal && !isRight && answer !== null }]}
					disabled={locked || reveal}
					aria-label="Numerador de la respuesta"
					onclick={() => (active = 'num')}
				>
					{numText || '?'}
				</button>
				<span class="bar" aria-hidden="true"></span>
				<button
					type="button"
					class={['box', { active: active === 'den' && !reveal && !locked, right: reveal && isRight, wrong: reveal && !isRight && answer !== null }]}
					disabled={locked || reveal}
					aria-label="Denominador de la respuesta"
					onclick={() => (active = 'den')}
				>
					{denText || '?'}
				</button>
			</div>
			{#if reveal && answer !== null}
				<span class={['verdict-badge', { right: isRight, wrong: !isRight }]} aria-label={isRight ? 'Correcto' : 'Incorrecto'}>
					{isRight ? '\u2713\uFE0E' : '\u2717\uFE0E'}
				</span>
			{/if}
		</div>
		{#if showVisual}
			<MultiplyVisual model={problem} maxWidth="min(18rem, 88cqi)" />
		{/if}
		{#if reveal && !isRight}
			<div class="correction">
				<span>Respuesta:</span>
				<FractionText num={expected.num} den={expected.den} size="1.25rem" />
			</div>
		{/if}
	</div>

	<div class="controls-col">
		<Keypad onkey={pressKey} />
	</div>
</div>

<style>
	.practice {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.6rem, 2.5cqb, 1.1rem);
		width: 100%;
	}
	.visual-col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 2cqb, 0.85rem);
		width: 100%;
	}
	.ask {
		margin: 0;
		font-weight: 700;
		color: var(--ink);
		text-align: center;
		max-width: 34rem;
		font-size: clamp(0.95rem, 2.6cqi, 1.1rem);
	}
	.equation {
		display: flex;
		align-items: center;
		gap: clamp(0.45rem, 2cqi, 0.85rem);
		flex-wrap: wrap;
		justify-content: center;
	}
	.whole,
	.op {
		font-family: var(--digits);
		font-size: clamp(1.3rem, 5cqi, 1.9rem);
		font-weight: 700;
		color: var(--ink);
	}
	.frac-input {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
	}
	.box {
		min-width: 48px;
		min-height: 44px;
		padding: 0.15rem 0.5rem;
		font-family: var(--digits);
		font-size: clamp(1.15rem, 4cqi, 1.5rem);
		font-weight: 700;
		color: var(--ink);
		background: var(--paper);
		border: 2px solid var(--ink);
		border-radius: 0.5rem;
		cursor: pointer;
	}
	.box.active {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}
	.box.right {
		border-color: var(--right, #1b7f4b);
		background: color-mix(in srgb, var(--right, #1b7f4b) 12%, var(--paper));
	}
	.box.wrong {
		border-style: dashed;
		border-color: var(--wrong, #b42318);
		background: color-mix(in srgb, var(--wrong, #b42318) 10%, var(--paper));
	}
	.bar {
		width: 100%;
		height: 3px;
		background: var(--ink);
		border-radius: 2px;
	}
	.verdict-badge {
		font-size: 1.4rem;
		font-weight: 800;
	}
	.verdict-badge.right {
		color: var(--right, #1b7f4b);
	}
	.verdict-badge.wrong {
		color: var(--wrong, #b42318);
	}
	.correction {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 700;
		color: var(--ink);
	}
	.controls-col {
		display: flex;
		justify-content: center;
	}
	@media (orientation: landscape) {
		.practice {
			flex-direction: row;
			justify-content: center;
			align-items: center;
			gap: clamp(0.75rem, 3cqi, 1.8rem);
		}
		.visual-col {
			flex: 1 1 auto;
			min-width: 0;
		}
		.controls-col {
			flex: 0 0 auto;
		}
	}
</style>
