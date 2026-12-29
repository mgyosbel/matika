<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { encodeOrder, EQ, GT, LT, SIGN_WORDS, SIGNS } from '$lib/math/compare';
	import { answerOfCompareFraction, isCorrectCompareFraction, sortedFractions, type CompareFractionProblem } from '$lib/math/compare-fractions';
	import { fractionWords } from '$lib/math/fractions';
	import FractionText from '../fractions/FractionText.svelte';
	import { guideCaption, questionOf, verdictOf } from './activity';
	import CompareBars from './CompareBars.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: CompareFractionProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const showBars = $derived(support === 'guided');
	const question = $derived(questionOf(p));
	const caption = $derived(showBars ? guideCaption(p) : '');
	const seed = $derived(
		JSON.stringify(p)
			.split('')
			.reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 17) >>> 0
	);

	// Reading order left-to-right: <, =, >
	const SIGN_OPTIONS = [LT, EQ, GT] as const;

	// Precomputed option states to avoid {@const} tags in templates (Svelte 5 runes mode).
	const pickOptions = $derived(
		p.type === 'pick'
			? [p.a, p.b].map((f, i) => {
					const picked = answer === i;
					const right = reveal && isCorrectCompareFraction(p, i);
					return { f, i, picked, right, wrong: reveal && picked && !right };
				})
			: []
	);
	const signChoices = $derived(
		p.type === 'compare'
			? SIGN_OPTIONS.map((val) => {
					const picked = answer === val;
					const right = reveal && isCorrectCompareFraction(p, val);
					return { val, picked, right, wrong: reveal && picked && !right };
				})
			: []
	);

	// Local tap-order state for `order` problems.
	let pickedOrder = $state<number[]>([]);
	const orderSlots = $derived(p.type === 'order' ? (reveal ? sortedFractions(p.items, p.dir) : pickedOrder) : []);
	const slotItems = $derived(p.type === 'order' ? p.items.map((_, k) => (orderSlots[k] !== undefined ? p.items[orderSlots[k]] : null)) : []);
	const orderRight = $derived(p.type === 'order' && reveal && answer === answerOfCompareFraction(p));
	const orderWrong = $derived(p.type === 'order' && reveal && answer !== null && answer !== answerOfCompareFraction(p));

	$effect(() => {
		if (p.type !== 'order') return;
		answer = pickedOrder.length === p.items.length ? encodeOrder(pickedOrder) : null;
	});

	function tapOrderItem(i: number) {
		if (locked || p.type !== 'order' || pickedOrder.includes(i)) return;
		pickedOrder = [...pickedOrder, i];
	}
</script>

<div class={['practice', p.type, { 'with-bars': showBars }]}>
	{#if p.type === 'pick'}
		{#if showBars}
			<div class="picture">
				<CompareBars items={[p.a, p.b]} {seed} maxWidth="min(100%, 22rem)" />
			</div>
		{/if}
		<div class="answer-side">
			{#if note}<p class="note">{note}</p>{/if}
			<p class="question">{question}</p>
			{#if caption}<p class="caption">{caption}</p>{/if}
			<div class="pair-choices" role="radiogroup" aria-label={question}>
				{#each pickOptions as opt (opt.i)}
					<button
						type="button"
						class={['btn frac-choice', { picked: opt.picked, right: opt.right, wrong: opt.wrong }]}
						role="radio"
						aria-checked={opt.picked}
						disabled={locked}
						aria-label={fractionWords(opt.f.num, opt.f.den)}
						onclick={() => (answer = opt.i)}
					>
						<FractionText num={opt.f.num} den={opt.f.den} size="clamp(1.4rem, 5.5cqi, 2.2rem)" />
						{#if opt.right || (!reveal && opt.picked)}
							<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>
						{:else if opt.wrong}
							<span class="tick wrong-mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
						{/if}
					</button>
				{/each}
			</div>
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
	{:else if p.type === 'compare'}
		{#if showBars}
			<div class="picture compare-pic">
				<CompareBars items={[p.a, p.b]} {seed} maxWidth="min(100%, 17rem)" />
				<div class="pair-display">
					<FractionText num={p.a.num} den={p.a.den} size="clamp(1.25rem, 5cqi, 2rem)" />
					<span class={['sign-box', { picked: answer !== null && !reveal, revealed: reveal }]}>
						{reveal ? SIGNS[answerOfCompareFraction(p)] : answer === null ? '?' : SIGNS[answer]}
					</span>
					<FractionText num={p.b.num} den={p.b.den} size="clamp(1.25rem, 5cqi, 2rem)" />
				</div>
			</div>
			<div class="answer-side">
				{#if note}<p class="note">{note}</p>{/if}
				<p class="question">{question}</p>
				{#if caption}<p class="caption">{caption}</p>{/if}
				<div class="sign-choices with-words" role="radiogroup" aria-label={question}>
					{#each signChoices as opt (opt.val)}
						<button
							type="button"
							class={['btn sign-btn', { picked: opt.picked, right: opt.right, wrong: opt.wrong }]}
							role="radio"
							aria-checked={opt.picked}
							disabled={locked}
							aria-label={SIGN_WORDS[opt.val]}
							onclick={() => (answer = opt.val)}
						>
							<span class="sym" aria-hidden="true">{SIGNS[opt.val]}</span>
							<span class="word" aria-hidden="true">{SIGN_WORDS[opt.val]}</span>
							{#if opt.right || (!reveal && opt.picked)}
								<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>
							{:else if opt.wrong}
								<span class="tick wrong-mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
							{/if}
						</button>
					{/each}
				</div>
				{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
			</div>
		{:else}
			<div class="compare-stack">
				{#if note}<p class="note">{note}</p>{/if}
				<div class="pair-display big">
					<FractionText num={p.a.num} den={p.a.den} size="clamp(1.65rem, 6.5cqi, 2.7rem)" />
					<span class={['sign-box big', { picked: answer !== null && !reveal, revealed: reveal }]}>
						{reveal ? SIGNS[answerOfCompareFraction(p)] : answer === null ? '?' : SIGNS[answer]}
					</span>
					<FractionText num={p.b.num} den={p.b.den} size="clamp(1.65rem, 6.5cqi, 2.7rem)" />
				</div>
				<p class="question">{question}</p>
				<div class="sign-choices" role="radiogroup" aria-label={question}>
					{#each signChoices as opt (opt.val)}
						<button
							type="button"
							class={['btn sign-btn', { picked: opt.picked, right: opt.right, wrong: opt.wrong }]}
							role="radio"
							aria-checked={opt.picked}
							disabled={locked}
							aria-label={SIGN_WORDS[opt.val]}
							onclick={() => (answer = opt.val)}
						>
							<span class="sym" aria-hidden="true">{SIGNS[opt.val]}</span>
							{#if opt.right || (!reveal && opt.picked)}
								<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>
							{:else if opt.wrong}
								<span class="tick wrong-mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
							{/if}
						</button>
					{/each}
				</div>
				{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
			</div>
		{/if}
	{:else}
		{#if showBars}
			<div class="picture order-pic">
				<CompareBars items={p.items} {seed} maxWidth="min(100%, 20rem)" />
			</div>
		{/if}
		<div class="answer-side order-side">
			{#if note}<p class="note">{note}</p>{/if}
			<p class="question">{question}</p>
			{#if caption}<p class="caption">{caption}</p>{/if}
			<div class={['order-slots', { right: orderRight, wrong: orderWrong }]} aria-label="Orden elegido">
				{#each slotItems as item, k (k)}
					{#if k > 0}
						<span class={['slot-sep', { neutral: !reveal }]} aria-hidden="true">
							{reveal ? (p.dir === 'up' ? '<' : '>') : '·'}
						</span>
					{/if}
					<div class={['order-slot', { filled: item !== null }]}>
						{#if item !== null}
							<FractionText num={item.num} den={item.den} size="clamp(1.05rem, 4.2cqi, 1.55rem)" />
						{:else}
							<span class="q-mark" aria-hidden="true">?</span>
						{/if}
					</div>
				{/each}
				{#if orderRight}
					<span class="order-badge" aria-hidden="true">&#x2713;&#xFE0E;</span>
				{:else if orderWrong}
					<span class="order-badge wrong-mark" aria-hidden="true">&#x2717;&#xFE0E;</span>
				{/if}
			</div>
			{#if !locked}
				<div class="order-choices">
					{#each p.items as f, i (i)}
						<button
							type="button"
							class="btn order-btn"
							disabled={pickedOrder.includes(i)}
							aria-label={fractionWords(f.num, f.den)}
							onclick={() => tapOrderItem(i)}
						>
							<FractionText num={f.num} den={f.den} size="clamp(1.1rem, 4.4cqi, 1.65rem)" />
						</button>
					{/each}
					<button type="button" class="btn clear-btn" disabled={pickedOrder.length === 0} onclick={() => (pickedOrder = [])}> Borrar </button>
				</div>
			{/if}
			{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
		</div>
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: nowrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 1.8cqb, 1rem) clamp(0.75rem, 3cqi, 1.8rem);
		width: 100%;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.practice {
			flex-direction: column;
			gap: 0.65rem;
		}
		.picture,
		.answer-side {
			flex: 0 0 auto;
			width: 100%;
		}
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.3rem, 1.4cqb, 0.65rem);
		flex: 1 1 0;
		min-width: 0;
		max-width: 20rem;
	}
	.order-pic {
		max-width: 17rem;
	}
	.answer-side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.28rem, 1.3cqb, 0.65rem);
		flex: 1 1 0;
		min-width: 0;
		max-width: 22rem;
	}
	.compare-stack {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2.4cqb, 1rem);
		width: 100%;
	}
	.order-side {
		max-width: 24rem;
	}
	.pair-display {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2.2cqi, 1.1rem);
	}
	.pair-display.big {
		gap: clamp(0.65rem, 3cqi, 1.4rem);
	}
	.sign-box {
		display: inline-grid;
		place-items: center;
		min-width: clamp(1.9rem, 7cqi, 2.6rem);
		min-height: clamp(1.9rem, 7cqi, 2.6rem);
		border: 3px dashed var(--warn);
		border-radius: 0.45rem;
		font-family: var(--digits);
		font-size: clamp(1.25rem, 5cqi, 1.85rem);
		font-weight: 700;
		color: var(--warn);
		line-height: 1;
	}
	.sign-box.big {
		min-width: clamp(2.2rem, 8.5cqi, 3.1rem);
		min-height: clamp(2.2rem, 8.5cqi, 3.1rem);
		font-size: clamp(1.45rem, 5.8cqi, 2.2rem);
	}
	.sign-box.picked,
	.sign-box.revealed {
		border-style: solid;
		border-color: var(--ink);
		color: var(--ink);
		background: #fffdf7;
	}
	.pair-choices {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		gap: clamp(0.75rem, 3.2cqi, 1.5rem);
	}
	.frac-choice {
		position: relative;
		min-width: clamp(4.2rem, 14cqi, 6rem);
		min-height: clamp(4.4rem, 14cqi, 6.2rem);
		padding: 0.45rem 0.9rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}
	.sign-choices {
		display: flex;
		flex-wrap: nowrap;
		justify-content: center;
		gap: clamp(0.5rem, 2.2cqi, 0.95rem);
	}
	.sign-choices.with-words {
		flex-direction: column;
		align-items: stretch;
		width: min(100%, 11rem);
		gap: 0.35rem;
	}
	.sign-btn {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		min-width: clamp(2.7rem, 9.5cqi, 3.8rem);
		min-height: 48px;
		padding: 0.25rem 0.6rem;
	}
	.with-words .sign-btn {
		justify-content: flex-start;
		padding-inline: 0.7rem;
		min-height: 44px;
		white-space: nowrap;
	}
	.sym {
		font-family: var(--digits);
		font-size: clamp(1.5rem, 5cqi, 2.1rem);
		font-weight: 700;
		line-height: 1;
	}
	.word {
		font-family: var(--hand);
		font-size: clamp(0.95rem, 3cqi, 1.18rem);
		font-weight: 700;
		line-height: 1.1;
	}
	.frac-choice.picked,
	.sign-btn.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.frac-choice.right,
	.sign-btn.right {
		outline: 4px solid var(--good);
		outline-offset: 2px;
	}
	.frac-choice.wrong,
	.sign-btn.wrong {
		outline: 3px dashed var(--ink);
		outline-offset: 2px;
	}
	.order-slots {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.25rem, 1.4cqi, 0.55rem);
	}
	.order-slot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: clamp(2.85rem, 11cqi, 3.8rem);
		min-height: clamp(3.35rem, 11cqi, 4.4rem);
		padding: 0.2rem 0.35rem;
		border: 2.5px dashed var(--pencil);
		border-radius: 10px;
		background: #fffdf7;
	}
	.order-slot.filled {
		border-style: solid;
		border-color: var(--ink);
	}
	.order-slots.right .order-slot {
		border-color: var(--good);
		border-width: 3px;
	}
	.order-slots.wrong .order-slot {
		border-style: dashed;
		border-color: var(--ink);
	}
	.q-mark {
		font-family: var(--digits);
		font-size: 1.35rem;
		font-weight: 700;
		color: var(--pencil);
	}
	.slot-sep {
		font-family: var(--digits);
		font-size: clamp(1.3rem, 5cqi, 1.9rem);
		font-weight: 700;
		line-height: 1;
	}
	.slot-sep.neutral {
		color: var(--pencil);
	}
	.order-choices {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: clamp(0.35rem, 1.6cqi, 0.7rem);
	}
	.order-btn {
		min-width: clamp(3.1rem, 11cqi, 4.1rem);
		min-height: clamp(3.6rem, 12cqi, 4.6rem);
		padding: 0.25rem 0.45rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}
	.order-btn:disabled {
		opacity: 0.3;
	}
	.clear-btn {
		min-height: 44px;
		min-width: 44px;
		padding: 0.25rem 0.75rem;
		font-size: clamp(0.95rem, 3cqi, 1.15rem);
		font-weight: 700;
	}
	.clear-btn:disabled {
		opacity: 0.4;
	}
	.tick,
	.order-badge {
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
	.tick {
		position: absolute;
		top: -0.5rem;
		right: -0.5rem;
	}
	.wrong-mark {
		border-style: dashed;
	}
	.question {
		margin: 0;
		font-size: clamp(0.98rem, 3.8cqi, 1.35rem);
		font-weight: 700;
		line-height: 1.22;
		text-align: center;
	}
	.caption,
	.note,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: clamp(0.8rem, 2.7cqi, 1.02rem);
		text-align: center;
		line-height: 1.22;
	}
	.verdict {
		color: var(--ink);
		font-weight: 700;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.35rem 0.75rem;
		}
		.compare-stack {
			gap: 0.4rem;
		}
		.question {
			font-size: 0.92rem;
		}
		.caption,
		.note,
		.verdict {
			font-size: 0.76rem;
		}
		.sign-choices.with-words {
			width: min(100%, 9.5rem);
			gap: 0.28rem;
		}
		.with-words .sign-btn {
			padding: 0.18rem 0.55rem;
			gap: 0.35rem;
			min-height: 44px;
		}
		.sym {
			font-size: 1.25rem;
		}
		.word {
			font-size: 0.82rem;
		}
		.order-slot {
			min-width: 2.5rem;
			min-height: 2.9rem;
		}
		.order-btn {
			min-width: 2.7rem;
			min-height: 3.1rem;
		}
		.frac-choice {
			min-width: 3.5rem;
			min-height: 3.6rem;
		}
	}
</style>
