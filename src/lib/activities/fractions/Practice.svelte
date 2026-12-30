<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { fractionWords, isCorrectFraction, SET_ITEMS, type FractionAnswer, type FractionProblem } from '$lib/math/fractions';
	import Keypad from '$lib/widgets/Keypad.svelte';
	import { choiceLetter, guideCaption, questionOf, verdictOf } from './activity';
	import FractionFigure from './FractionFigure.svelte';
	import FractionSet from './FractionSet.svelte';
	import FractionText from './FractionText.svelte';
	import InteractiveFraction from './InteractiveFraction.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: FractionProblem;
		support: Support;
		answer?: FractionAnswer | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const question = $derived(questionOf(p));
	const termsLabel = (num: number, den: number) => `fracción con ${num} arriba y ${den} abajo`;
	const caption = $derived(support === 'guided' ? guideCaption(p) : '');
	const seed = $derived(
		JSON.stringify(p)
			.split('')
			.reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 11) >>> 0
	);

	// Local state for `write` (two clickable fraction boxes filled via shared Keypad).
	let numTyped = $state('');
	let denTyped = $state('');
	let activeSlot = $state<'num' | 'den'>('num');

	$effect(() => {
		if (p.type !== 'write') return;
		answer = numTyped === '' || denTyped === '' ? null : { num: Number(numTyped), den: Number(denTyped) };
	});

	function onKey(k: string) {
		if (locked || p.type !== 'write') return;
		if (activeSlot === 'num') {
			if (k === '⌫') numTyped = numTyped.slice(0, -1);
			else if (numTyped.length < 2) numTyped += k;
		} else {
			if (k === '⌫') denTyped = denTyped.slice(0, -1);
			else if (denTyped.length < 2) denTyped += k;
		}
	}

	// Local state binding for `build` count.
	let buildCount = $state<number | null>(null);
	$effect(() => {
		if (p.type === 'build') answer = buildCount;
	});
</script>

<div class={['practice', p.type]}>
	{#if p.type === 'term'}
		<div class="picture term-pic">
			<FractionText num={p.num} den={p.den} size="clamp(2.4rem, 11cqi, 4.2rem)" />
		</div>
		<div class="answer-side">
			{#if note}<p class="note">{note}</p>{/if}
			<p class="question">{question}</p>
			{#if caption}<p class="caption">{caption}</p>{/if}
			<div class="choices" role="radiogroup" aria-label={question}>
				{#each [p.num, p.den] as val (val)}
					{@const picked = answer === val}
					{@const right = reveal && isCorrectFraction(p, val)}
					{@const wrong = reveal && picked && !right}
					<button
						type="button"
						class={['btn choice num-choice', { picked, right, wrong }]}
						role="radio"
						aria-checked={picked}
						disabled={locked}
						onclick={() => (answer = val)}
					>
						{val}
						{#if right || (!reveal && picked)}
							<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if wrong}
							<span class="tick wrong-mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
						{/if}
					</button>
				{/each}
			</div>
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
	{:else if p.type === 'read'}
		<div class="picture read-pic">
			{#if p.direction === 'to-words'}
				<FractionText num={p.num} den={p.den} size="clamp(2.2rem, 10cqi, 3.8rem)" label={termsLabel(p.num, p.den)} />
			{:else}
				<p class="word-prompt">«{fractionWords(p.num, p.den)}»</p>
			{/if}
		</div>
		<div class="answer-side">
			{#if note}<p class="note">{note}</p>{/if}
			<p class="question">{question}</p>
			{#if caption}<p class="caption">{caption}</p>{/if}
			<div
				class={['choices', { 'frac-choices': p.direction === 'to-fraction', 'word-choices': p.direction === 'to-words' }]}
				role="radiogroup"
				aria-label={question}
			>
				{#each p.options as opt, i (i)}
					{@const picked = answer === i}
					{@const right = reveal && isCorrectFraction(p, i)}
					{@const wrong = reveal && picked && !right}
					<button
						type="button"
						class={['btn choice', { 'frac-btn': p.direction === 'to-fraction', picked, right, wrong }]}
						role="radio"
						aria-checked={picked}
						disabled={locked}
						aria-label={p.direction === 'to-words' ? fractionWords(opt.num, opt.den) : termsLabel(opt.num, opt.den)}
						onclick={() => (answer = i)}
					>
						{#if p.direction === 'to-words'}
							{fractionWords(opt.num, opt.den)}
						{:else}
							<FractionText num={opt.num} den={opt.den} size="clamp(1.25rem, 5cqi, 1.9rem)" label={termsLabel(opt.num, opt.den)} />
						{/if}
						{#if right || (!reveal && picked)}
							<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if wrong}
							<span class="tick wrong-mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
						{/if}
					</button>
				{/each}
			</div>
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
	{:else if p.type === 'write'}
		<div class="picture write-pic">
			{#if p.repr === 'set'}
				<FractionSet
					item={p.item ?? 'manzana'}
					num={p.num}
					den={p.den}
					label="conjunto de {SET_ITEMS[p.item ?? 'manzana'].many} con {SET_ITEMS[p.item ?? 'manzana'].fem ? 'algunas marcadas' : 'algunos marcados'}"
				/>
			{:else}
				<FractionFigure
					shape={p.repr}
					num={p.num}
					den={p.den}
					variant={p.variant}
					{seed}
					numberPieces={support === 'guided' || reveal}
					size="min(clamp(7.5rem, 34cqi, 14rem), 46cqb)"
					label="figura dividida en partes"
				/>
			{/if}
			<p class="question">{question}</p>
			{#if caption}<p class="caption">{caption}</p>{/if}
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
		<div class="write-entry">
			<div class="frac-input-wrap">
				{#if note}<p class="note">{note}</p>{/if}
				<div class="frac-input" role="group" aria-label="Escribe numerador y denominador">
					<button
						type="button"
						class={['slot-btn', { active: activeSlot === 'num' && !locked }]}
						disabled={locked}
						aria-label="Numerador: {numTyped || 'vacío'}"
						aria-pressed={activeSlot === 'num'}
						onclick={() => (activeSlot = 'num')}
					>
						<span class="slot-val">{numTyped || '?'}</span>
					</button>
					<span class="frac-bar" aria-hidden="true"></span>
					<button
						type="button"
						class={['slot-btn', { active: activeSlot === 'den' && !locked }]}
						disabled={locked}
						aria-label="Denominador: {denTyped || 'vacío'}"
						aria-pressed={activeSlot === 'den'}
						onclick={() => (activeSlot = 'den')}
					>
						<span class="slot-val">{denTyped || '?'}</span>
					</button>
				</div>
			</div>
			{#if !locked}<Keypad onkey={onKey} />{/if}
		</div>
	{:else if p.type === 'build'}
		<div class="build-wrap">
			<div class="build-head">
				{#if note}<p class="note">{note}</p>{/if}
				<p class="question">{question}</p>
				{#if !p.showWords}
					<FractionText num={p.num} den={p.den} size="clamp(1.6rem, 6.5cqi, 2.3rem)" />
				{/if}
				{#if caption}<p class="caption">{caption}</p>{/if}
			</div>
			<InteractiveFraction repr={p.repr} den={p.den} item={p.item} {locked} bind:count={buildCount} />
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
	{:else}
		<div class="pick-wrap">
			{#if note}<p class="note">{note}</p>{/if}
			<div class="pick-head">
				<p class="question">{question}</p>
				{#if !p.showWords}
					<FractionText num={p.num} den={p.den} size="clamp(1.5rem, 6cqi, 2.2rem)" />
				{/if}
			</div>
			{#if caption}<p class="caption">{caption}</p>{/if}
			<div class="pick-row" role="radiogroup" aria-label={question}>
				{#each p.choices as spec, i (i)}
					{@const picked = answer === i}
					{@const right = reveal && isCorrectFraction(p, i)}
					{@const wrong = reveal && picked && !right}
					<button
						type="button"
						class={['btn pick-btn', { picked, right, wrong }]}
						role="radio"
						aria-checked={picked}
						disabled={locked}
						aria-label="Figura {choiceLetter(i)}"
						onclick={() => (answer = i)}
					>
						<FractionFigure
							shape={spec.shape}
							num={spec.num}
							den={spec.den}
							equal={spec.equal}
							variant={spec.variant}
							seed={seed + i * 19}
							size="min(clamp(4.6rem, 23cqi, 10rem), 40cqb)"
							label="Figura {choiceLetter(i)}"
						/>
						<span class="letter">{choiceLetter(i)}</span>
						{#if right || (!reveal && picked)}
							<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if wrong}
							<span class="tick wrong-mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
						{/if}
					</button>
				{/each}
			</div>
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 1.8cqb, 1rem) clamp(0.75rem, 3cqi, 1.8rem);
		width: 100%;
	}
	.practice.term,
	.practice.read {
		flex-wrap: nowrap;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.practice.term,
		.practice.read,
		.practice.write {
			flex-direction: column;
			gap: 0.6rem;
		}
		.practice.term .picture,
		.practice.read .picture,
		.practice.write .picture,
		.practice.term .answer-side,
		.practice.read .answer-side {
			flex: 0 0 auto;
		}
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
		flex: 1 1 10rem;
		min-width: 0;
	}
	.term-pic,
	.read-pic {
		flex: 0 1 12rem;
	}
	.write-pic {
		flex: 1 1 12rem;
		max-width: 24rem;
	}
	.answer-side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.6cqb, 0.75rem);
		flex: 1 1 14rem;
		min-width: 0;
		max-width: 28rem;
	}
	.word-prompt {
		margin: 0;
		font-family: var(--hand);
		font-size: clamp(1.3rem, 5.5cqi, 2rem);
		font-weight: 700;
		text-align: center;
		line-height: 1.2;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: clamp(0.45rem, 2cqi, 0.9rem);
	}
	.word-choices {
		flex-direction: column;
		align-items: stretch;
		width: min(100%, 16rem);
	}
	.frac-choices {
		flex-wrap: nowrap;
	}
	.choice {
		position: relative;
		font-family: var(--hand);
		font-size: clamp(1rem, 3.6cqi, 1.35rem);
		font-weight: 700;
		min-width: 44px;
		min-height: 48px;
		padding: 0.35rem 0.9rem;
	}
	.num-choice {
		font-family: var(--digits);
		font-size: clamp(1.5rem, 5cqi, 2.1rem);
		min-width: 4rem;
		min-height: 4rem;
	}
	.frac-btn {
		padding: 0.4rem 0.85rem;
		min-width: 4rem;
	}
	.choice.picked,
	.pick-btn.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.choice.right,
	.pick-btn.right {
		outline: 4px solid var(--good);
		outline-offset: 2px;
	}
	.choice.wrong,
	.pick-btn.wrong {
		outline: 3px dashed var(--ink);
		outline-offset: 2px;
	}
	.write-entry {
		flex: 1 1 0;
		min-width: min-content;
		display: flex;
		flex-wrap: nowrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 2.4cqi, 1.2rem);
	}
	.frac-input-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.frac-input {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
	}
	.slot-btn {
		appearance: none;
		border: 2.5px dashed var(--ink);
		border-radius: 10px;
		background: #fffdf7;
		color: var(--ink);
		min-width: clamp(3.2rem, 11cqi, 4.4rem);
		min-height: clamp(2.85rem, 9cqi, 3.6rem);
		padding: 0.2rem 0.4rem;
		cursor: pointer;
		font-family: var(--digits);
		font-size: clamp(1.4rem, 5cqi, 2rem);
		font-weight: 700;
		display: grid;
		place-items: center;
	}
	.slot-btn.active {
		background: #ffe27a;
		border-style: solid;
		border-width: 3.5px;
		outline: 2.5px solid var(--ink);
		outline-offset: 2px;
	}
	.frac-bar {
		width: 100%;
		min-width: clamp(3.6rem, 12cqi, 4.8rem);
		height: 4px;
		background: var(--ink);
		border-radius: 2px;
	}
	.build-wrap,
	.pick-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.6cqb, 0.75rem);
		width: 100%;
	}
	.build-head,
	.pick-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem 0.8rem;
	}
	.build-head {
		flex-direction: column;
		gap: 0.25rem;
	}
	.pick-row {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		align-items: stretch;
		gap: clamp(0.35rem, 2cqi, 1.1rem);
		width: 100%;
		padding-inline: 0.25rem;
	}
	.pick-btn {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		padding: clamp(0.25rem, 1.4cqi, 0.6rem);
		min-width: 44px;
		min-height: 44px;
		flex: 0 1 11rem;
	}
	.letter {
		font-family: var(--digits);
		font-size: clamp(0.95rem, 3cqi, 1.2rem);
		font-weight: 700;
		line-height: 1;
	}
	.tick {
		position: absolute;
		top: -0.5rem;
		right: -0.5rem;
		display: grid;
		place-items: center;
		width: 1.4rem;
		height: 1.4rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		color: var(--ink);
		font-size: 0.9rem;
		font-weight: 700;
		line-height: 1;
	}
	.wrong-mark {
		border-style: dashed;
	}
	.question {
		margin: 0;
		font-size: clamp(0.98rem, 3.8cqi, 1.38rem);
		font-weight: 700;
		line-height: 1.22;
		text-align: center;
	}
	.caption,
	.note,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: clamp(0.82rem, 2.8cqi, 1.05rem);
		text-align: center;
		line-height: 1.22;
	}
	.verdict {
		color: var(--ink);
		font-weight: 700;
	}
	@media (max-height: 500px) {
		.question {
			font-size: 0.96rem;
		}
		.caption,
		.note,
		.verdict {
			font-size: 0.8rem;
		}
		.choice {
			font-size: 0.95rem;
			padding: 0.25rem 0.65rem;
			min-height: 44px;
		}
		.slot-btn {
			min-width: 2.9rem;
			min-height: 44px;
			font-size: 1.3rem;
		}
		.word-prompt {
			font-size: 1.25rem;
		}
	}
</style>
