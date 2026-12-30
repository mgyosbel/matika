<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { formatSpDecimal, formatValueWithUnit, type ProportionalityAnswer, type ProportionalityProblem } from '$lib/math/proportionality';
	import { questionOf, verdictOf } from './activity';
	import PropVisual from './PropVisual.svelte';

	let {
		problem,
		support: _support = 'independent',
		showAsk = true,
		reveal = false,
		locked = false,
		answer = $bindable(null)
	}: {
		problem: ProportionalityProblem;
		support?: Support;
		showAsk?: boolean;
		reveal?: boolean;
		locked?: boolean;
		answer?: ProportionalityAnswer | null;
	} = $props();

	const prompt = $derived(questionOf(problem));
	const verdict = $derived(verdictOf(problem));

	function pick(idx: number) {
		if (locked || reveal) return;
		answer = idx;
	}

	function labelFor(val: number): string {
		if (problem.type === 'table') return formatSpDecimal(val);
		return formatValueWithUnit(val, problem.unit);
	}
</script>

<div class="practice prop-practice">
	{#if showAsk}
		<p class="ask">{prompt}</p>
	{/if}

	<div class="body">
		<div class="visual">
			{#if problem.type === 'table'}
				<PropVisual
					kind="table"
					labelA={problem.labelA}
					labelB={problem.labelB}
					rowA={problem.rowA}
					rowB={problem.rowB}
					missingIndex={problem.missingIndex}
					hideMissing={!reveal}
				/>
			{:else}
				<PropVisual
					kind="bars"
					labelA={problem.type === 'rule-of-three' ? problem.labelA.toLowerCase() : problem.item}
					labelB={problem.type === 'rule-of-three' ? problem.labelB : problem.unit}
					givenQty={problem.givenQty}
					givenTotal={problem.givenTotal}
					targetQty={problem.targetQty}
					unit={problem.unit}
					hideAnswer={!reveal}
				/>
			{/if}
		</div>

		<div class="choices">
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
					<span class="choice-val">{labelFor(val)}</span>
					{#if isRight}
						<span class="badge" aria-hidden="true">✓︎</span>
					{:else if isWrong}
						<span class="badge" aria-hidden="true">✗︎</span>
					{/if}
				</button>
			{/each}
		</div>
	</div>

	{#if reveal}
		<p class="verdict">{verdict}</p>
	{/if}
</div>

<style>
	.prop-practice {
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
	.choices {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		justify-content: center;
		gap: 0.6rem;
		width: 100%;
	}
	.choice-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-width: 96px;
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
		font-size: clamp(1.2rem, 3.4cqi, 1.6rem);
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
			max-width: 380px;
		}
	}
	@media (max-height: 500px) {
		.prop-practice {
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
