<script lang="ts">
	import FractionText from '$lib/activities/fractions/FractionText.svelte';
	import type { Support } from '$lib/engine/types';
	import { formatDecimal, type DecimalAnswer, type DecimalProblem } from '$lib/math/decimals';
	import { questionOf, verdictOf } from './activity';
	import DecimalVisual from './DecimalVisual.svelte';

	let {
		problem,
		support: _support = 'independent',
		reveal = false,
		locked = false,
		answer = $bindable(null)
	}: {
		problem: DecimalProblem;
		support?: Support;
		reveal?: boolean;
		locked?: boolean;
		answer?: DecimalAnswer | null;
	} = $props();

	const prompt = $derived(questionOf(problem));
	const verdict = $derived(verdictOf(problem));

	function pick(val: number) {
		if (locked || reveal) return;
		answer = val;
	}
</script>

<div class="practice dec-practice">
	<p class="ask">{prompt}</p>

	<div class="body">
		{#if problem.type === 'write'}
			<div class="visual">
				<DecimalVisual kind={problem.repr} value100={problem.value100} />
			</div>
			<div class="choices num-choices">
				{#each problem.choices as val, i}
					{@const isRight = reveal && i === problem.correct}
					{@const isWrong = reveal && answer === i && i !== problem.correct}
					{@const isPicked = !reveal && answer === i}
					<button
						type="button"
						class={['choice-btn', { picked: isPicked, right: isRight, wrong: isWrong }]}
						onclick={() => pick(i)}
						aria-pressed={answer === i}
						disabled={locked}
					>
						<span class="choice-val">{formatDecimal(val, problem.forceTwoDecimals)}</span>
						{#if isRight}
							<span class="badge" aria-hidden="true">✓︎</span>
						{:else if isWrong}
							<span class="badge" aria-hidden="true">✗︎</span>
						{/if}
					</button>
				{/each}
			</div>
		{:else if problem.type === 'read'}
			<div class="choices word-choices">
				{#each problem.choices as opt, i}
					{@const isRight = reveal && i === problem.correct}
					{@const isWrong = reveal && answer === i && i !== problem.correct}
					{@const isPicked = !reveal && answer === i}
					<button
						type="button"
						class={['choice-btn', { picked: isPicked, right: isRight, wrong: isWrong }]}
						onclick={() => pick(i)}
						aria-pressed={answer === i}
						disabled={locked}
					>
						<span class={problem.direction === 'from-words' ? 'choice-val' : 'choice-words'}>{opt.label}</span>
						{#if isRight}
							<span class="badge" aria-hidden="true">✓︎</span>
						{:else if isWrong}
							<span class="badge" aria-hidden="true">✗︎</span>
						{/if}
					</button>
				{/each}
			</div>
		{:else if problem.type === 'fraction'}
			{#if problem.direction === 'frac-to-dec'}
				<div class="visual">
					<FractionText num={problem.num} den={problem.den} size="2.4rem" />
				</div>
			{/if}
			<div class="choices num-choices">
				{#each problem.choices as opt, i}
					{@const isRight = reveal && i === problem.correct}
					{@const isWrong = reveal && answer === i && i !== problem.correct}
					{@const isPicked = !reveal && answer === i}
					<button
						type="button"
						class={['choice-btn', { picked: isPicked, right: isRight, wrong: isWrong }]}
						onclick={() => pick(i)}
						aria-pressed={answer === i}
						disabled={locked}
					>
						{#if problem.direction === 'dec-to-frac' && opt.num != null && opt.den != null}
							<FractionText num={opt.num} den={opt.den} size="1.45rem" />
						{:else}
							<span class="choice-val">{opt.label}</span>
						{/if}
						{#if isRight}
							<span class="badge" aria-hidden="true">✓︎</span>
						{:else if isWrong}
							<span class="badge" aria-hidden="true">✗︎</span>
						{/if}
					</button>
				{/each}
			</div>
		{:else if problem.type === 'place'}
			<div class="visual">
				<DecimalVisual kind="table" value100={problem.value100} highlight={reveal ? problem.ask : undefined} />
			</div>
			<div class="choices num-choices">
				{#each problem.choices as digit, i}
					{@const isRight = reveal && i === problem.correct}
					{@const isWrong = reveal && answer === i && i !== problem.correct}
					{@const isPicked = !reveal && answer === i}
					<button
						type="button"
						class={['choice-btn', { picked: isPicked, right: isRight, wrong: isWrong }]}
						onclick={() => pick(i)}
						aria-pressed={answer === i}
						disabled={locked}
					>
						<span class="choice-val">{digit}</span>
						{#if isRight}
							<span class="badge" aria-hidden="true">✓︎</span>
						{:else if isWrong}
							<span class="badge" aria-hidden="true">✗︎</span>
						{/if}
					</button>
				{/each}
			</div>
		{:else if problem.type === 'line'}
			<div class="visual line-visual">
				<DecimalVisual
					kind="line"
					start={problem.start}
					value100={problem.value100}
					interactive={!locked && !reveal}
					selected={answer}
					{reveal}
					onpick={(v) => pick(v)}
				/>
			</div>
		{/if}
	</div>

	{#if reveal}
		<p class="verdict">{verdict}</p>
	{/if}
</div>

<style>
	.dec-practice {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.7rem;
		width: 100%;
		padding: 0.15rem;
	}
	.ask {
		margin: 0;
		font-weight: 800;
		font-size: clamp(1rem, 3.2cqi, 1.35rem);
		color: var(--ink);
		text-align: center;
		line-height: 1.25;
	}
	.body {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.85rem;
		width: 100%;
	}
	.visual {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.line-visual {
		width: 100%;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		justify-content: center;
		gap: 0.6rem;
		width: 100%;
	}
	.word-choices {
		flex-direction: column;
		max-width: 440px;
	}
	.choice-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-width: 84px;
		min-height: 52px;
		padding: 0.45rem 0.95rem;
		border: 2.5px solid var(--ink);
		border-radius: 12px;
		background: #fffdf7;
		color: var(--ink);
		font-weight: 800;
		cursor: pointer;
	}
	.choice-btn:disabled {
		cursor: default;
	}
	.choice-btn.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.choice-btn.right {
		background: #d8f3dc;
		border-color: #1b4332;
	}
	.choice-btn.wrong {
		background: #fde2e4;
		border: 2.5px dashed #9b2226;
	}
	.choice-val {
		font-family: var(--digits);
		font-size: clamp(1.25rem, 3.6cqi, 1.65rem);
	}
	.choice-words {
		font-size: clamp(0.95rem, 2.8cqi, 1.15rem);
		text-align: center;
	}
	.badge {
		font-weight: 900;
		font-size: 1.15rem;
	}
	.verdict {
		margin: 0;
		font-weight: 700;
		font-size: clamp(0.92rem, 2.6cqi, 1.1rem);
		color: var(--ink);
		text-align: center;
	}
	@media (orientation: landscape) and (min-height: 501px) {
		.body {
			flex-direction: row;
			flex-wrap: wrap;
			gap: 1.2rem;
		}
		.choices {
			width: auto;
			max-width: 360px;
		}
		.word-choices {
			min-width: 240px;
		}
	}
	@media (max-height: 500px) {
		.dec-practice {
			gap: 0.4rem;
		}
		.body {
			gap: 0.5rem;
		}
		.choice-btn {
			min-height: 44px;
			padding: 0.3rem 0.7rem;
		}
	}
</style>
