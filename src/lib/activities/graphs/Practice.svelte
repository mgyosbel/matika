<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, isChoiceProblem, isLineProblem, type GraphProblem } from '$lib/math/graphs';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { question } from './activity';
	import LineGraph from './LineGraph.svelte';
	import PieChart from './PieChart.svelte';

	let {
		problem,
		support,
		answer = $bindable<number | null>(null),
		work = $bindable<null>(null),
		reveal,
		locked
	}: {
		problem: GraphProblem;
		support: Support;
		answer?: number | null;
		work?: null;
		reveal: boolean;
		locked: boolean;
	} = $props();

	void work;

	const prompt = $derived(question(problem));
	const guided = $derived(support === 'guided');

	const highlightLineIndices = $derived.by(() => {
		if (!isLineProblem(problem)) return [];
		if (problem.kind === 'line-value') return [problem.pointIndex];
		if (problem.kind === 'line-change' || problem.kind === 'line-trend') {
			return [problem.fromIndex, problem.toIndex];
		}
		return [];
	});

	const pieHiddenIndex = $derived(problem.kind === 'pie-missing' ? problem.missingIndex : null);
	const pieHighlightIndex = $derived(
		problem.kind === 'pie-percent' || problem.kind === 'pie-fraction' || problem.kind === 'pie-amount'
			? problem.sectorIndex
			: problem.kind === 'pie-missing'
				? problem.missingIndex
				: null
	);
	const hidePiePercents = $derived(problem.kind === 'pie-fraction' && !reveal && !guided);

	const choiceOptions = $derived(isChoiceProblem(problem) ? problem.choices.map((label, i) => ({ value: i, label })) : []);
	const correctIndex = $derived(answerOf(problem));
	const unitSuffix = $derived(problem.kind === 'pie-percent' || problem.kind === 'pie-missing' ? '\u00a0%' : '');
</script>

<div class="practice graphs-practice">
	<div class="visual">
		{#if isLineProblem(problem)}
			<LineGraph series={problem.series} highlightIndices={highlightLineIndices} showGuide={guided || reveal} />
		{:else}
			<PieChart chart={problem.chart} hiddenIndex={pieHiddenIndex} highlightIndex={pieHighlightIndex} hideLabelsPercent={hidePiePercents} />
		{/if}
	</div>

	<div class="controls">
		<p class="ask">{prompt}</p>
		{#if isChoiceProblem(problem)}
			<div class="choices" role="radiogroup">
				{#each choiceOptions as o (o.value)}
					<button
						type="button"
						class={[
							'btn choice',
							{
								picked: !reveal && answer === o.value,
								right: reveal && o.value === correctIndex,
								wrong: reveal && answer === o.value && o.value !== correctIndex
							}
						]}
						role="radio"
						aria-checked={answer === o.value}
						disabled={locked}
						onclick={() => (answer = o.value)}
					>
						{o.label}{#if reveal && o.value === correctIndex}<span class="badge" aria-hidden="true">
								&#x2713;&#xFE0E;
							</span>{:else if reveal && answer === o.value && o.value !== correctIndex}<span class="badge wrong-badge" aria-hidden="true">
								&#x2717;&#xFE0E;
							</span>{:else if !reveal && answer === o.value}<span class="badge" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
					</button>
				{/each}
			</div>
			{#if reveal}
				<p class="reveal-msg">Respuesta correcta: {problem.choices[correctIndex]}</p>
			{/if}
		{:else}
			<NumberEntry text={unitSuffix ? `${unitSuffix}` : '='} maxLength={3} bind:answer {locked} />
			{#if reveal}
				<p class="reveal-msg">Respuesta correcta: {answerOf(problem)}{unitSuffix}</p>
			{/if}
		{/if}
	</div>
</div>

<style>
	.graphs-practice {
		display: flex;
		flex-wrap: nowrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem 1.25rem;
		width: 100%;
	}
	.visual {
		flex: 1 1 52%;
		min-width: 0;
		max-width: 440px;
		display: flex;
		justify-content: center;
	}
	.controls {
		flex: 1 1 45%;
		min-width: 0;
		max-width: 380px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(0.9rem, 2cqi, 1.05rem);
		font-weight: 700;
		color: var(--ink);
		text-align: center;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: center;
	}
	.choice {
		position: relative;
		font-family: var(--digits);
		font-size: clamp(1.1rem, 2.6cqi, 1.45rem);
		min-width: 3.4em;
		padding: 0.45rem 0.75rem;
		border: 2px solid var(--ink);
	}
	.choice.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.choice.right {
		background: #dcfce7;
		border: 3px solid var(--ink);
	}
	.choice.wrong {
		background: #fee2e2;
		border: 3px dashed var(--ink);
	}
	.badge {
		position: absolute;
		top: -0.55rem;
		right: -0.55rem;
		display: grid;
		place-items: center;
		width: 1.3rem;
		height: 1.3rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		color: var(--ink);
		font-family: var(--body, inherit);
		font-size: 0.85rem;
		line-height: 1;
	}
	.wrong-badge {
		border-style: dashed;
	}
	.reveal-msg {
		margin: 0;
		font-weight: 700;
		color: var(--ink);
		font-size: 0.9rem;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.graphs-practice {
			flex-direction: column;
			gap: 0.35rem;
		}
		.visual,
		.controls {
			flex: 0 0 auto;
			width: 100%;
			max-width: 100%;
		}
		.controls {
			gap: 0.3rem;
		}
		.ask {
			font-size: 0.9rem;
		}
	}
</style>
