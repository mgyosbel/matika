<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import { SURVEYS, type DataTable } from '$lib/math/data';
	import { categoryCount, type DataDemo } from './activity';
	import Icon from '$lib/widgets/Icon.svelte';
	import Tally from './Tally.svelte';
	import TallyTable from './TallyTable.svelte';
	import BarChart from './BarChart.svelte';
	import Pictogram from './Pictogram.svelte';

	let { widget, ondone }: { widget: DataDemo; ondone: () => void } = $props();

	let shown = $state(0);
	const total = $derived(
		widget.type === 'build'
			? widget.items.length
			: widget.type === 'tally'
				? widget.total
				: widget.byRow
					? widget.table.rows.length
					: widget.table.rows.reduce((a, r) => a + r.count, 0)
	);
	/** A chart demo fills its rows in order, one thing at a time. */
	const partial = $derived.by((): DataTable | null => {
		if (widget.type !== 'chart') return null;
		let left = widget.byRow ? widget.table.rows.slice(0, shown).reduce((a, r) => a + r.count, 0) : shown;
		return {
			...widget.table,
			rows: widget.table.rows.map((r) => {
				const count = Math.min(r.count, left);
				left -= count;
				return { ...r, count };
			})
		};
	});
	/** How many the row being filled has now, read aloud. */
	const current = $derived.by(() => {
		if (widget.type !== 'chart') return null;
		if (widget.byRow) return shown > 0 ? widget.table.rows[shown - 1].count : null;
		let left = shown;
		for (const r of widget.table.rows) {
			if (left <= r.count) return left;
			left -= r.count;
		}
		return null;
	});
	const done = $derived(shown >= total);

	const table = $derived.by((): DataTable | null => {
		if (widget.type !== 'build') return null;
		const cats = [...new Set(widget.items)].sort((a, b) => a - b);
		const sorted = widget.items.slice(0, shown);
		return { survey: widget.survey, rows: cats.map((category) => ({ category, count: sorted.filter((i) => i === category).length })) };
	});
	const lastRow = $derived(widget.type === 'build' && shown > 0 && table ? table.rows.findIndex((r) => r.category === widget.items[shown - 1]) : null);

	function more() {
		if (done) return;
		shown += 1;
		if (widget.type === 'build') speak(SURVEYS[widget.survey].categories[widget.items[shown - 1]].one);
		else if (widget.type === 'chart' && widget.byRow) {
			const row = widget.table.rows[shown - 1];
			speak(categoryCount(widget.table.survey, row.category, row.count));
		} else if (widget.type === 'chart') speak(String(current ?? shown));
		else speak(String(shown));
		if (shown >= total) ondone();
	}
</script>

<div class="col">
	{#if widget.type === 'build' && table}
		<div class="pile" aria-label="Por clasificar">
			{#each widget.items.slice(shown) as item, i (shown + i)}
				<span class="item"><Icon id={SURVEYS[widget.survey].categories[item].icon} size="100%" seed={shown + i + 1} /></span>
			{/each}
			{#if done}<span class="empty">✓</span>{/if}
		</div>
		<TallyTable {table} numbers={done} highlight={lastRow} />
		<button class="btn primary" disabled={done} onclick={more}>Otro</button>
	{:else if widget.type === 'chart' && partial}
		<div class="charts">
			<TallyTable table={widget.table} numbers />
			{#if widget.chart.kind === 'pictogram'}
				<Pictogram table={partial} scale={widget.chart.scale} labels title={false} />
			{:else}
				<BarChart table={partial} max={Math.max(...widget.table.rows.map((r) => r.count))} labels={widget.chart.labels} guide title={false} />
			{/if}
		</div>
		<button class="btn primary" disabled={done} onclick={more}>Otro</button>
	{:else if widget.type === 'tally'}
		<div class="card"><Tally count={shown} size={4} labels /></div>
		<p class="count">{shown}</p>
		<button class="btn primary" disabled={done} onclick={more}>Otro palote</button>
	{/if}
</div>

<style>
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.5rem, 3cqb, 1.25rem);
		width: 100%;
	}
	.col .btn {
		font-size: 1.5rem;
		padding: 0.6rem 2rem;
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
	}
	.pile {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.3rem;
		min-height: 3rem;
		max-width: min(100cqi, 30rem);
	}
	.item {
		width: clamp(2.2rem, 9cqi, 3rem);
		height: clamp(2.2rem, 9cqi, 3rem);
	}
	.empty {
		font-size: 2rem;
		color: var(--good);
	}
	.card {
		background: #fff;
		padding: 0.75rem 1rem;
		border-radius: 1rem;
		border: 2px solid var(--ink, #222);
		min-height: 4rem;
		min-width: 4rem;
	}
	.count {
		margin: 0;
		font-family: var(--digits);
		font-size: 2.5rem;
		font-weight: 700;
	}
</style>
