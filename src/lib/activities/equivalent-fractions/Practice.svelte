<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import {
		answerOfEquivalent,
		isCorrectEquivalent,
		isFractionValue,
		type EquivalentFractionAnswer,
		type EquivalentFractionProblem
	} from '$lib/math/equivalent-fractions';
	import { fractionWords } from '$lib/math/fractions';
	import Keypad from '$lib/widgets/Keypad.svelte';
	import FractionText from '../fractions/FractionText.svelte';
	import { opSymbol, questionOf, verdictOf } from './activity';
	import EquivBars from './EquivBars.svelte';

	let {
		problem,
		support,
		reveal,
		locked,
		answer = $bindable(null)
	}: {
		problem: EquivalentFractionProblem;
		support: Support;
		reveal: boolean;
		locked: boolean;
		answer?: EquivalentFractionAnswer | null;
	} = $props();

	let numText = $state('');
	let denText = $state('');
	let activeSlot = $state<'num' | 'den'>('num');

	// Reset local digit buffers whenever the problem changes.
	$effect(() => {
		const _p = problem;
		if (problem.type === 'missing-term') {
			numText = '';
			denText = '';
			activeSlot = 'num';
		} else if (problem.type === 'simplify') {
			numText = '';
			denText = '';
			activeSlot = 'num';
		}
	});

	function updateMissing(digits: string) {
		numText = digits.slice(0, 2);
		const n = numText === '' ? null : Number(numText);
		answer = n;
	}

	function updateSimplify(slot: 'num' | 'den', digits: string) {
		const clean = digits.slice(0, 2);
		if (slot === 'num') numText = clean;
		else denText = clean;
		const n = numText === '' ? null : Number(numText);
		const d = denText === '' ? null : Number(denText);
		answer = n !== null && d !== null && d > 0 ? { num: n, den: d } : null;
	}

	function onKey(d: string) {
		if (locked || reveal) return;
		if (problem.type === 'missing-term') {
			updateMissing(numText + d);
		} else if (problem.type === 'simplify') {
			const cur = activeSlot === 'num' ? numText : denText;
			updateSimplify(activeSlot, cur + d);
		}
	}

	function onBack() {
		if (locked || reveal) return;
		if (problem.type === 'missing-term') {
			updateMissing(numText.slice(0, -1));
		} else if (problem.type === 'simplify') {
			const cur = activeSlot === 'num' ? numText : denText;
			updateSimplify(activeSlot, cur.slice(0, -1));
		}
	}

	function onKeypad(k: string) {
		if (locked || reveal) return;
		if (k === '⌫') onBack();
		else onKey(k);
	}

	const pickedOption = $derived(typeof answer === 'number' ? answer : null);
	const rightAnswer = $derived(answerOfEquivalent(problem));
	const isRight = $derived(reveal && answer !== null && isCorrectEquivalent(problem, answer));
	const rightFrac = $derived(isFractionValue(rightAnswer) ? rightAnswer : null);
	const optionViews = $derived(
		problem.type === 'visual-pick'
			? problem.options.map((opt, i) => {
					const picked = pickedOption === i;
					return {
						opt,
						i,
						picked,
						isCorrectOpt: reveal && i === problem.right,
						isWrongPicked: reveal && picked && i !== problem.right
					};
				})
			: []
	);
</script>

<div class="practice">
	<div class="stage-main">
		<p class="ask">{questionOf(problem)}</p>

		{#if problem.type === 'visual-pick'}
			<div class="visual-area">
				{#if support === 'guided'}
					<EquivBars items={[problem.target]} maxWidth="19rem" />
				{:else}
					<div class="target-frac">
						<FractionText num={problem.target.num} den={problem.target.den} size="clamp(1.6rem, 6cqi, 2.2rem)" />
					</div>
				{/if}

				<div class="options" role="group" aria-label="Elige la fracción equivalente">
					{#each optionViews as { opt, i, picked, isCorrectOpt, isWrongPicked } (i)}
						<button
							type="button"
							class={[
								'opt',
								{
									picked: picked && !reveal,
									correct: isCorrectOpt,
									wrong: isWrongPicked
								}
							]}
							disabled={locked || reveal}
							aria-pressed={picked}
							onclick={() => (answer = i)}
						>
							<FractionText num={opt.num} den={opt.den} size="clamp(1.25rem, 4.5cqi, 1.7rem)" />
							{#if isCorrectOpt}
								<span class="badge ok" aria-hidden="true">✓&#xFE0E;</span>
							{:else if isWrongPicked}
								<span class="badge bad" aria-hidden="true">✗&#xFE0E;</span>
							{/if}
						</button>
					{/each}
				</div>
			</div>
		{:else if problem.type === 'missing-term'}
			<div class="eq-row">
				<FractionText num={problem.base.num} den={problem.base.den} size="clamp(1.5rem, 5.5cqi, 2.1rem)" />
				<span class="eq-mid">
					{#if support === 'guided'}
						<span class="op-pill">{opSymbol(problem.op, problem.factor)}</span>
					{/if}
					<span class="eq-sign">=</span>
				</span>
				<span class="frac-slot">
					{#if problem.missing === 'num'}
						<span class={['slot', { active: !reveal, ok: reveal && isRight, bad: reveal && !isRight }]}>
							{reveal ? problem.target.num : numText || '?'}
						</span>
					{:else}
						<span class="fixed-term">{problem.target.num}</span>
					{/if}
					<span class="slot-bar"></span>
					{#if problem.missing === 'den'}
						<span class={['slot', { active: !reveal, ok: reveal && isRight, bad: reveal && !isRight }]}>
							{reveal ? problem.target.den : numText || '?'}
						</span>
					{:else}
						<span class="fixed-term">{problem.target.den}</span>
					{/if}
				</span>
			</div>
		{:else}
			<div class="eq-row">
				<FractionText num={problem.fraction.num} den={problem.fraction.den} size="clamp(1.5rem, 5.5cqi, 2.1rem)" />
				<span class="eq-sign">=</span>
				<span class="frac-slot">
					<button
						type="button"
						class={['slot', { active: activeSlot === 'num' && !reveal, ok: reveal && isRight, bad: reveal && !isRight }]}
						disabled={locked || reveal}
						aria-label="Numerador"
						onclick={() => (activeSlot = 'num')}
					>
						{reveal && rightFrac ? rightFrac.num : numText || '?'}
					</button>
					<span class="slot-bar"></span>
					<button
						type="button"
						class={['slot', { active: activeSlot === 'den' && !reveal, ok: reveal && isRight, bad: reveal && !isRight }]}
						disabled={locked || reveal}
						aria-label="Denominador"
						onclick={() => (activeSlot = 'den')}
					>
						{reveal && rightFrac ? rightFrac.den : denText || '?'}
					</button>
				</span>
			</div>
		{/if}

		{#if reveal}
			<p class="verdict">{verdictOf(problem)}</p>
		{/if}
	</div>

	{#if problem.type !== 'visual-pick'}
		<div class="pad-wrap">
			<Keypad onkey={onKeypad} />
		</div>
	{/if}
</div>

<style>
	.practice {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.6rem, 3cqi, 1.5rem);
		width: 100%;
		flex-wrap: wrap;
	}
	.stage-main {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.45rem, 2cqb, 0.9rem);
		flex: 1 1 15rem;
		min-width: 0;
	}
	.ask {
		margin: 0;
		font-size: clamp(0.95rem, 3cqi, 1.15rem);
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
	.visual-area {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.5rem, 2.2cqb, 1rem);
		width: 100%;
	}
	.target-frac {
		display: flex;
		justify-content: center;
	}
	.options {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: clamp(0.45rem, 2cqi, 0.9rem);
	}
	.opt {
		position: relative;
		min-width: 4.2rem;
		min-height: 4.2rem;
		padding: 0.45rem 0.7rem;
		border: 3px solid var(--ink);
		border-radius: 14px;
		background: #fffdf7;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.opt.picked {
		background: #f0eee6;
		box-shadow: 0 0 0 3px var(--ink);
	}
	.opt.correct {
		background: #e6f6ea;
		border-color: #1f6b3a;
	}
	.opt.wrong {
		background: #fdecec;
		border-style: dashed;
		border-color: #a62626;
	}
	.badge {
		position: absolute;
		top: -0.55rem;
		right: -0.55rem;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 999px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-size: 0.9rem;
		font-weight: 800;
		color: #fff;
		border: 2px solid var(--ink);
	}
	.badge.ok {
		background: #1f6b3a;
	}
	.badge.bad {
		background: #a62626;
	}
	.eq-row {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.55rem, 2.5cqi, 1.1rem);
	}
	.eq-mid {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
	}
	.op-pill {
		border: 2px solid var(--ink);
		border-radius: 999px;
		padding: 0.05rem 0.45rem;
		background: #fff8dc;
		font-family: var(--digits);
		font-size: clamp(0.85rem, 2.8cqi, 1rem);
		font-weight: 800;
		color: var(--ink);
	}
	.eq-sign {
		font-family: var(--digits);
		font-size: clamp(1.4rem, 5cqi, 2rem);
		font-weight: 800;
		color: var(--ink);
	}
	.frac-slot {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
	}
	.slot,
	.fixed-term {
		min-width: 2.9rem;
		min-height: 2.9rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-family: var(--digits);
		font-size: clamp(1.3rem, 4.5cqi, 1.8rem);
		font-weight: 800;
		color: var(--ink);
		border-radius: 10px;
	}
	.slot {
		border: 2.5px dashed var(--pencil);
		background: #fffdf7;
		cursor: pointer;
	}
	.slot.active {
		border-style: solid;
		border-color: var(--ink);
		background: #fff8dc;
	}
	.slot.ok {
		border-style: solid;
		border-color: #1f6b3a;
		background: #e6f6ea;
	}
	.slot.bad {
		border-style: dashed;
		border-color: #a62626;
		background: #fdecec;
	}
	.slot-bar {
		width: 100%;
		min-width: 3rem;
		height: 3.5px;
		background: var(--ink);
		border-radius: 2px;
	}
	.verdict {
		margin: 0;
		font-size: clamp(0.9rem, 2.8cqi, 1.05rem);
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
	.pad-wrap {
		flex: 0 0 auto;
	}
</style>
