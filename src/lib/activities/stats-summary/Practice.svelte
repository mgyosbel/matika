<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, type StatsSummaryProblem } from '$lib/math/stats-summary';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { question } from './activity';
	import StatsBarVisual from './StatsBarVisual.svelte';

	let {
		problem,
		support,
		answer = $bindable<number | null>(null),
		work = $bindable<null>(null),
		reveal,
		locked,
		showAsk = true
	}: {
		problem: StatsSummaryProblem;
		support: Support;
		answer?: number | null;
		work?: null;
		reveal: boolean;
		locked: boolean;
		showAsk?: boolean;
	} = $props();

	void work;

	const prompt = $derived(question(problem));
	const guided = $derived(support === 'guided');
	const showGuide = $derived(guided || reveal);
	const expected = $derived(answerOf(problem));
</script>

<div class="practice stats-practice">
	<div class="visual">
		<StatsBarVisual title={problem.title} values={problem.values} kind={problem.kind} {showGuide} sorted={problem.sorted ?? guided} />
		<p class="data-pills" aria-label={`Datos: ${problem.values.join(', ')}`}>
			{#each problem.values as v, i (i)}
				<span class="pill">{v}</span>
			{/each}
		</p>
	</div>

	<div class="controls">
		{#if showAsk}
			<p class="ask">{prompt}</p>
		{/if}
		<NumberEntry text="=" maxLength={3} bind:answer {locked} />
		{#if reveal}
			<p class="reveal-msg">Respuesta correcta: {expected} {problem.unit}</p>
		{/if}
	</div>
</div>

<style>
	.stats-practice {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}
	.visual {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		width: 100%;
	}
	.data-pills {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.35rem;
	}
	.pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2rem;
		padding: 0.2rem 0.5rem;
		border-radius: 999px;
		background: #f1f5f9;
		border: 1.5px solid #94a3b8;
		font-weight: 700;
		font-size: clamp(0.9rem, 2.5cqi, 1.05rem);
		color: #1e293b;
	}
	.controls {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(1rem, 3cqi, 1.2rem);
		font-weight: 700;
		text-align: center;
	}
	.reveal-msg {
		margin: 0;
		font-weight: 700;
		color: #166534;
		text-align: center;
	}

	@media (orientation: landscape) and (min-width: 640px) {
		.stats-practice {
			flex-direction: row;
			justify-content: center;
			align-items: center;
		}
		.visual {
			flex: 1 1 54%;
		}
		.controls {
			flex: 0 0 auto;
		}
	}
</style>
