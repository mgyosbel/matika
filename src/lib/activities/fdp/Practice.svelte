<script lang="ts">
	import FractionText from '$lib/activities/fractions/FractionText.svelte';
	import PercentVisual from '$lib/activities/percentages/PercentVisual.svelte';
	import type { Support } from '$lib/engine/types';
	import { formatDecimal, formatPercent, type FdpAnswer, type FdpProblem, type FdpValue } from '$lib/math/fdp';
	import { questionOf, verdictOf } from './activity';

	let {
		problem,
		support: _support = 'independent',
		showAsk = true,
		reveal = false,
		locked = false,
		answer = $bindable(null)
	}: {
		problem: FdpProblem;
		support?: Support;
		showAsk?: boolean;
		reveal?: boolean;
		locked?: boolean;
		answer?: FdpAnswer | null;
	} = $props();

	const prompt = $derived(questionOf(problem));
	const verdict = $derived(verdictOf(problem));
	const visualKind = $derived(problem.type === 'compare' ? 'none' : (problem.visual ?? 'grid'));

	function pick(idx: number) {
		if (locked || reveal) return;
		answer = idx;
	}

	function textFor(v: FdpValue): string {
		if (v.kind === 'decimal') return formatDecimal(v.value, v.digits);
		if (v.kind === 'percent') return formatPercent(v.value);
		return `${v.num}/${v.den}`;
	}
</script>

<div class="practice fdp-practice">
	{#if showAsk}
		<p class="ask">{prompt}</p>
	{/if}

	<div class="body">
		{#if visualKind !== 'none' && problem.type !== 'compare'}
			<div class="visual">
				<PercentVisual kind={visualKind} percent={problem.percent} />
			</div>
		{/if}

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
					<span class="choice-val">
						{#if val.kind === 'fraction'}
							<FractionText num={val.num} den={val.den} size="1.35rem" />
						{:else}
							{textFor(val)}
						{/if}
					</span>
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
	.fdp-practice {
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
		font-size: clamp(1.15rem, 3.2cqi, 1.55rem);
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
		.fdp-practice {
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
