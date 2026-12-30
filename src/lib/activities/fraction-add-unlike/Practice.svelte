<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOfAddUnlike, commonDenominatorParts, MINUS, type AddUnlikeAnswer, type AddUnlikeProblem } from '$lib/math/fraction-add-unlike';
	import Keypad from '$lib/widgets/Keypad.svelte';
	import FractionText from '../fractions/FractionText.svelte';
	import AddUnlikeVisual from './AddUnlikeVisual.svelte';
	import { questionOf } from './activity';

	let {
		problem,
		support = 'independent',
		reveal = false,
		locked = false,
		showAsk = false,
		answer = $bindable(null)
	}: {
		problem: AddUnlikeProblem;
		support?: Support;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
		answer?: AddUnlikeAnswer | null;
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

	const expected = $derived(answerOfAddUnlike(problem));
	const parts = $derived(commonDenominatorParts(problem));
	const isRight = $derived(reveal && answer !== null && answer.num === expected.num && answer.den === expected.den);
	const opSymbol = $derived(problem.op === 'add' ? '+' : MINUS);
	const showVisual = $derived(support !== 'independent' || problem.story === null);
	const showCommon = $derived(support === 'guided');
	const askText = $derived(questionOf(problem));
</script>

<div class="practice">
	<div class="visual-col">
		{#if showAsk && problem.story}
			<p class="ask">{askText}</p>
		{/if}
		<div class="equation" aria-live="off">
			<FractionText num={problem.a} den={problem.denA} size="clamp(1.15rem, 4.2cqi, 1.6rem)" />
			<span class="op" aria-label={problem.op === 'add' ? 'más' : 'menos'}>{opSymbol}</span>
			<FractionText num={problem.b} den={problem.denB} size="clamp(1.15rem, 4.2cqi, 1.6rem)" />
			<span class="op" aria-hidden="true">=</span>
			<div class="frac-input">
				<button
					type="button"
					class={[
						'box',
						{
							active: active === 'num' && !reveal && !locked,
							right: reveal && isRight,
							wrong: reveal && !isRight && answer !== null
						}
					]}
					disabled={locked || reveal}
					aria-label="Numerador de la respuesta"
					onclick={() => (active = 'num')}
				>
					{numText || '?'}
				</button>
				<span class="bar" aria-hidden="true"></span>
				<button
					type="button"
					class={[
						'box',
						{
							active: active === 'den' && !reveal && !locked,
							right: reveal && isRight,
							wrong: reveal && !isRight && answer !== null
						}
					]}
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
		{#if support === 'guided'}
			<p class="hint-den">Denominador común: <strong>{parts.commonDen}</strong></p>
		{/if}
		{#if showVisual}
			<AddUnlikeVisual op={problem.op} a={problem.a} denA={problem.denA} b={problem.b} denB={problem.denB} {showCommon} maxWidth="min(20rem, 90cqi)" />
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
		justify-content: center;
		gap: clamp(0.5rem, 2cqb, 1rem);
		width: 100%;
	}
	.visual-col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 1.6cqb, 0.75rem);
		width: 100%;
		min-width: 0;
	}
	.controls-col {
		display: flex;
		justify-content: center;
		align-items: center;
		flex-shrink: 0;
	}
	.ask {
		margin: 0;
		font-size: clamp(0.9rem, 3cqi, 1.08rem);
		line-height: 1.25;
		text-align: center;
		max-width: 34ch;
		color: var(--ink);
	}
	.hint-den {
		margin: 0;
		font-size: clamp(0.85rem, 2.8cqi, 1rem);
		color: var(--ink);
	}
	.equation {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.4rem, 1.8cqi, 0.8rem);
		flex-wrap: nowrap;
	}
	.op {
		font-family: var(--digits);
		font-size: clamp(1.25rem, 4.6cqi, 1.8rem);
		font-weight: 700;
		color: var(--ink);
	}
	.frac-input {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
	}
	.box {
		min-width: 48px;
		min-height: 44px;
		padding: 0.15rem 0.45rem;
		border: 2.5px solid var(--pencil);
		border-radius: 10px;
		background: #fffdf7;
		font-family: var(--digits);
		font-size: clamp(1.1rem, 4cqi, 1.45rem);
		font-weight: 700;
		color: var(--ink);
		cursor: pointer;
	}
	.box.active {
		border-color: var(--ink);
		box-shadow: 0 0 0 2px rgba(26, 26, 26, 0.18);
	}
	.box.right {
		border-color: #2e8b57;
		background: #eaf7ef;
	}
	.box.wrong {
		border-color: #a61c1c;
		border-style: dashed;
		background: #fdf0f0;
	}
	.bar {
		display: block;
		width: 100%;
		min-width: 48px;
		height: 3.5px;
		background: var(--ink);
		border-radius: 2px;
	}
	.correction {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 700;
		color: var(--ink);
	}
	.verdict-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1;
		border: 2.5px solid var(--ink);
	}
	.verdict-badge.right {
		color: #1e6b3d;
		border-color: #2e8b57;
		background: #eaf7ef;
	}
	.verdict-badge.wrong {
		color: #a61c1c;
		border-color: #a61c1c;
		border-style: dashed;
		background: #fdf0f0;
	}

	@media (orientation: landscape) {
		.practice {
			flex-direction: row;
			align-items: center;
			justify-content: center;
			gap: clamp(0.8rem, 3cqi, 2rem);
		}
		.visual-col {
			flex: 1 1 0;
		}
	}
</style>
