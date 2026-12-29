<script lang="ts">
	import DecimalVisual from '$lib/activities/decimals/DecimalVisual.svelte';
	import type { Support } from '$lib/engine/types';
	import { COMPARE_SIGNS, compareSignIndex, type CompareDecimalAnswer, type CompareDecimalProblem } from '$lib/math/compare-decimals';
	import { formatDecimal } from '$lib/math/decimals';
	import { questionOf, verdictOf } from './activity';
	import RoundLine from './RoundLine.svelte';

	let {
		problem,
		support: _support = 'independent',
		reveal = false,
		locked = false,
		showAsk = true,
		answer = $bindable(null)
	}: {
		problem: CompareDecimalProblem;
		support?: Support;
		reveal?: boolean;
		locked?: boolean;
		showAsk?: boolean;
		answer?: CompareDecimalAnswer | null;
	} = $props();

	const prompt = $derived(questionOf(problem));
	const verdict = $derived(verdictOf(problem));
	const signWord = ['menor que', 'igual que', 'mayor que'] as const;

	function pick(idx: number) {
		if (locked || reveal) return;
		answer = idx;
	}
</script>

<div class="practice cmp-dec-practice">
	{#if showAsk}
		<p class="ask">{prompt}</p>
	{/if}

	<div class="body">
		{#if problem.type === 'compare'}
			{#if problem.visual === 'grid' || problem.visual === 'bar'}
				<div class="pair-visual">
					<div class="vis-item">
						<DecimalVisual kind={problem.visual} value100={problem.a100} />
						<span class="num-pill">{formatDecimal(problem.a100)}</span>
					</div>
					<div class="vis-item">
						<DecimalVisual kind={problem.visual} value100={problem.b100} />
						<span class="num-pill">{formatDecimal(problem.b100)}</span>
					</div>
				</div>
			{:else}
				<div class="compare-row">
					<span class="cmp-num">{formatDecimal(problem.a100)}</span>
					<span class="cmp-slot" aria-hidden="true">?</span>
					<span class="cmp-num">{formatDecimal(problem.b100)}</span>
				</div>
			{/if}
			<div class="choices sign-choices">
				{#each COMPARE_SIGNS as sym, i}
					{@const rightIdx = compareSignIndex(problem.a100, problem.b100)}
					{@const isRight = reveal && i === rightIdx}
					{@const isWrong = reveal && answer === i && i !== rightIdx}
					{@const isPicked = !reveal && answer === i}
					<button
						type="button"
						class={['choice-btn sign-btn', { picked: isPicked, right: isRight, wrong: isWrong }]}
						onclick={() => pick(i)}
						aria-pressed={answer === i}
						aria-label={signWord[i]}
						disabled={locked}
					>
						<span class="choice-val">{sym}</span>
						{#if isRight}
							<span class="badge" aria-hidden="true">✓︎</span>
						{:else if isWrong}
							<span class="badge" aria-hidden="true">✗︎</span>
						{/if}
					</button>
				{/each}
			</div>
		{:else if problem.type === 'order'}
			<div class="order-pills" aria-label="Números a ordenar">
				{#each problem.values100 as v}
					<span class="num-pill">{formatDecimal(v)}</span>
				{/each}
			</div>
			<div class="choices order-choices">
				{#each problem.choices as list, i}
					{@const isRight = reveal && i === problem.correct}
					{@const isWrong = reveal && answer === i && i !== problem.correct}
					{@const isPicked = !reveal && answer === i}
					<button
						type="button"
						class={['choice-btn order-btn', { picked: isPicked, right: isRight, wrong: isWrong }]}
						onclick={() => pick(i)}
						aria-pressed={answer === i}
						disabled={locked}
					>
						<span class="choice-list">{list.map((v) => formatDecimal(v)).join(problem.direction === 'asc' ? ' < ' : ' > ')}</span>
						{#if isRight}
							<span class="badge" aria-hidden="true">✓︎</span>
						{:else if isWrong}
							<span class="badge" aria-hidden="true">✗︎</span>
						{/if}
					</button>
				{/each}
			</div>
		{:else if problem.type === 'round'}
			{#if problem.showLine}
				<RoundLine value100={problem.value100} target={problem.target} />
			{:else}
				<div class="round-num">{formatDecimal(problem.value100)}</div>
			{/if}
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
						<span class="choice-val">{formatDecimal(val)}</span>
						{#if isRight}
							<span class="badge" aria-hidden="true">✓︎</span>
						{:else if isWrong}
							<span class="badge" aria-hidden="true">✗︎</span>
						{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	{#if reveal}
		<p class="verdict">{verdict}</p>
	{/if}
</div>

<style>
	.cmp-dec-practice {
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
	.pair-visual {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.9rem;
	}
	.vis-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}
	.compare-row {
		display: inline-flex;
		align-items: center;
		gap: 0.9rem;
		font-family: var(--digits);
		font-weight: 800;
		font-size: clamp(1.8rem, 6cqi, 2.5rem);
		color: var(--ink);
	}
	.cmp-slot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.6rem;
		height: 2.6rem;
		border: 2.5px dashed var(--ink);
		border-radius: 10px;
		font-size: 1.4rem;
		color: var(--ink);
	}
	.round-num {
		font-family: var(--digits);
		font-weight: 800;
		font-size: clamp(2rem, 7cqi, 2.8rem);
		color: var(--ink);
		padding: 0.25rem 0.9rem;
		border: 2.5px solid var(--ink);
		border-radius: 14px;
		background: #fffdf7;
	}
	.order-pills {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.num-pill {
		font-family: var(--digits);
		font-weight: 800;
		font-size: clamp(1.1rem, 3.2cqi, 1.4rem);
		padding: 0.2rem 0.65rem;
		border: 2px solid var(--ink);
		border-radius: 10px;
		background: #fffdf7;
		color: var(--ink);
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		justify-content: center;
		gap: 0.6rem;
		width: 100%;
	}
	.order-choices {
		flex-direction: column;
		max-width: 420px;
	}
	.choice-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-width: 80px;
		min-height: 52px;
		padding: 0.45rem 0.9rem;
		border: 2.5px solid var(--ink);
		border-radius: 12px;
		background: #fffdf7;
		color: var(--ink);
		font-weight: 800;
		cursor: pointer;
	}
	.sign-btn {
		min-width: 68px;
		min-height: 56px;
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
		font-size: clamp(1.3rem, 3.8cqi, 1.7rem);
	}
	.choice-list {
		font-family: var(--digits);
		font-size: clamp(1.05rem, 3cqi, 1.35rem);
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
	@media (max-height: 500px) {
		.cmp-dec-practice {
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
