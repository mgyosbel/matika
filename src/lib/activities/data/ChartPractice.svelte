<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOfChart, axisTop, type ChartProblem } from '$lib/math/charts';
	import { SURVEYS } from '$lib/math/data';
	import Icon from '$lib/widgets/Icon.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { question } from './activity';
	import BarChart from './BarChart.svelte';
	import Pictogram from './Pictogram.svelte';
	import TallyTable from './TallyTable.svelte';

	/** A Practice Step on a pictogram or a bar chart: reading it, or building one row of it from a tally table. */
	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: { problem: ChartProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean; compact?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
	const c = $derived(answerOfChart(p));
	const paper = $derived(support === 'paper');
	const building = $derived(p.type !== 'chart' && !paper);
	const choice = $derived(p.type === 'chart' && (p.question.type === 'most' || p.question.type === 'least'));
	/** Building, the row grows from 0 icons (or 0 up the axis); the answer stays unset until the first tap. */
	const value = $derived(answer ?? 0);
	const MAX = $derived(p.type === 'build-bar' ? axisTop(Math.max(...p.table.rows.map((r) => r.count)), 1) : 8);
	const table = $derived(p.type === 'chart' ? p.question.table : p.table);
	const step = (d: number) => {
		if (!locked) answer = Math.max(0, Math.min(MAX, value + d));
	};
	const more = $derived(p.type === 'build-bar' ? 'Sube la barra' : 'Pon un dibujo');
	const less = $derived(p.type === 'build-bar' ? 'Baja la barra' : 'Quita un dibujo');
</script>

<div class={['practice', { compact }]}>
	<div class="picture">
		<div class="charts">
			{#if p.type === 'chart'}
				{#if p.chart.kind === 'pictogram'}
					<Pictogram {table} scale={p.chart.scale} labels={(guided && p.question.type === 'how-many') || reveal} {compact} />
				{:else}
					<BarChart {table} labels={p.chart.labels} guide={(guided && p.question.type === 'how-many') || reveal} {compact} />
				{/if}
			{:else}
				<TallyTable {table} numbers={guided || reveal} compact={compact || building} />
				{#if building}
					{@const edit = { row: p.row, value: reveal ? c : value }}
					<div class="built">
						{#if p.type === 'build-pictogram'}
							<Pictogram {table} scale={p.scale} {edit} labels={guided} title={false} {compact} />
						{:else}
							<BarChart {table} {edit} guide={guided} title={false} {compact} />
						{/if}
						<div class="build">
							<button class="btn" aria-label={more} disabled={locked || value >= MAX} onclick={() => step(1)}>+</button>
							<button class="btn" aria-label={less} disabled={locked || value <= 0} onclick={() => step(-1)}>−</button>
						</div>
					</div>
				{/if}
			{/if}
		</div>
		<p class={['ask', { wide: p.type !== 'chart' && !paper }]}>{question(p)}</p>
	</div>
	{#if choice && p.type === 'chart'}
		{@const t = SURVEYS[table.survey]}
		<div class="options" role="radiogroup" aria-label={question(p)}>
			{#each table.rows as row, i (row.category)}
				<button
					class={['btn pick', { picked: answer === i, right: reveal && c === i }]}
					role="radio"
					aria-checked={answer === i}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<Icon id={t.categories[row.category].icon} size="2.2rem" />
					{t.categories[row.category].many}
				</button>
			{/each}
		</div>
	{:else if !building}
		<NumberEntry {note} text="" maxLength={2} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 1.5rem;
		max-width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		max-width: 100%;
	}
	.charts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		max-width: 100%;
	}
	/* Landscape: the table and the chart side by side, as height is what runs out. */
	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		.charts {
			flex-wrap: nowrap;
		}
		.charts > :global(*) {
			min-width: 0;
			flex-shrink: 1;
		}
		.charts .built {
			flex-direction: column;
		}
		.built .build {
			flex-direction: row;
		}
	}
	.ask {
		margin: 0;
		font-size: 1.3rem;
		text-align: center;
		max-width: 21rem;
	}
	.compact .ask {
		font-size: 1.15rem;
	}
	.ask.wide {
		max-width: none;
	}
	.options {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.6rem;
	}
	@container (max-width: 600px) {
		.built {
			flex-wrap: wrap;
			justify-content: center;
		}
		.build {
			flex-direction: row;
		}
		.options {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
		}
	}
	.built {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		max-width: 100%;
	}
	.build {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.build .btn {
		width: 3.2rem;
		height: 3.2rem;
		padding: 0;
		font-size: 2rem;
		line-height: 1;
	}
	.pick {
		min-height: 44px;
		min-width: 44px;
		font-size: 1.3rem;
		padding: 0.5rem 1rem;
	}
	.pick {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.right {
		outline: 4px solid var(--good);
	}
	@media (max-height: 500px) {
		.ask {
			font-size: 1.15rem;
		}
		.picture {
			gap: 0.3rem;
		}
	}
</style>
