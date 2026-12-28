<script lang="ts">
	import { axisTicks, axisTop } from '$lib/math/charts';
	import { SURVEYS, type DataTable } from '$lib/math/data';
	import { sketchLine, sketchPath, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS } from '$lib/widgets/icons';

	/**
	 * A vertical bar chart on a squared grid: the axis starts at 0, there is a gridline at every 1 and a number on every
	 * `labels` lines. Under each bar, its picture and its name (never colour alone). With `guide`, a dashed line runs from
	 * each bar's top to the axis. With `edit`, bar `edit.row` is `edit.value` high and outlined, to be built.
	 */
	let {
		table,
		labels = 1,
		guide = false,
		edit = null,
		max,
		title = true,
		compact = false
	}: {
		table: DataTable;
		labels?: 1 | 2;
		guide?: boolean;
		edit?: { row: number; value: number } | null;
		/** Whether to write the survey's title above the chart (off when a tally table next to it already has it). */
		title?: boolean;
		/** The tallest bar the axis must reach, when the bars are still growing. */
		max?: number;
		compact?: boolean;
	} = $props();

	const survey = $derived(SURVEYS[table.survey]);
	/** Drawing units: one step up the axis, the width of a column and of its bar, the room for the axis numbers and the names. */
	const U = 18;
	const COL = 84;
	const BAR = 44;
	const AXIS = 34;
	const TOP = 10;
	const FOOT = 74;

	const top = $derived(axisTop(max ?? Math.max(...table.rows.map((r) => r.count)), labels));
	const height = $derived(top * U);
	const width = $derived(AXIS + table.rows.length * COL + 8);
	const y = (n: number) => TOP + height - n * U;
	const valueOf = (i: number) => (edit?.row === i ? edit.value : table.rows[i].count);
	const x = (i: number) => AXIS + i * COL + (COL - BAR) / 2;

	const grid = $derived(
		Array.from({ length: top + 1 }, (_, n) => ({ n, y: y(n), labelled: n % labels === 0 }))
	);
	const bars = $derived(
		table.rows.map((_, i) =>
			valueOf(i) > 0
				? sketchRect(x(i), y(valueOf(i)), BAR, valueOf(i) * U, {
						seed: i + 1,
						stroke: 'var(--ink)',
						strokeWidth: 2.5,
						fill: 'var(--units)',
						fillStyle: 'hachure',
						hachureGap: 6,
						roughness: 0.6
					})
				: []
		)
	);
	const axes = $derived([
		...sketchLine(AXIS, TOP - 4, AXIS, y(0), { seed: 90, stroke: 'var(--ink)', strokeWidth: 3, roughness: 0.4 }),
		...sketchLine(AXIS, y(0), width - 4, y(0), { seed: 91, stroke: 'var(--ink)', strokeWidth: 3, roughness: 0.4 })
	]);
	const ICON = 26;
	const icon = (i: number) => {
		const id = survey.categories[table.rows[i].category].icon;
		return ICONS[id].flatMap((part, k) =>
			sketchPath(part.d, { seed: k + 1, stroke: 'var(--ink)', strokeWidth: 3, fill: part.fill, fillStyle: part.solid ? 'solid' : 'hachure', hachureGap: 6 })
		);
	};
	/** A name on at most two lines: "días de" / "lluvia". */
	function lines(name: string): string[] {
		const spaces = [...name.matchAll(/ /g)].map((m) => m.index);
		if (name.length <= 9 || spaces.length === 0) return [name];
		const at = spaces.reduce((a, b) => (Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a));
		return [name.slice(0, at), name.slice(at + 1)];
	}
	const label = $derived(table.rows.map((r) => survey.categories[r.category].many));
</script>

<figure class={['bars', { compact }]}>
	{#if title}<figcaption>{survey.title}</figcaption>{/if}
	<svg viewBox="0 0 {width} {TOP + height + FOOT}" style:--ar={width / (TOP + height + FOOT)} role="img" aria-label="{survey.title}: gráfico de barras">
		{#each grid as g (g.n)}
			<line x1={AXIS} x2={width - 4} y1={g.y} y2={g.y} class={['gridline', { labelled: g.labelled }]} />
			{#if g.labelled}<text x={AXIS - 6} y={g.y} class="tick">{g.n}</text>{/if}
		{/each}
		{#each table.rows as _, i (i)}
			{#if edit?.row === i}
				<rect x={x(i) - 3} y={TOP - 2} width={BAR + 6} height={height + 2} class="slot" />
			{/if}
			<Sketch paths={bars[i]} />
			{#if guide && valueOf(i) > 0}
				<line x1={AXIS} x2={x(i)} y1={y(valueOf(i))} y2={y(valueOf(i))} class="guide" />
			{/if}
			<g transform="translate({AXIS + i * COL + COL / 2 - ICON / 2} {y(0) + 4}) scale({ICON / 100})">
				<Sketch paths={icon(i)} />
			</g>
			{#each lines(label[i]) as line, k (k)}
				<text x={AXIS + i * COL + COL / 2} y={y(0) + ICON + 18 + k * 17} class="name">{line}</text>
			{/each}
		{/each}
		<Sketch paths={axes} />
	</svg>
</figure>

<style>
	.bars {
		margin: 0;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 1rem;
		padding: 0.4rem 0.6rem 0.2rem;
		box-sizing: border-box;
		max-width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	figcaption {
		font-weight: 700;
		font-size: clamp(1rem, 3.5cqi, 1.25rem);
	}
	/* As tall as the screen allows, and no wider than the stage: the width follows the chart's own aspect ratio. */
	svg {
		display: block;
		height: auto;
		width: min(100%, 22rem, calc(clamp(11rem, 36vh, 20rem) * var(--ar)));
	}
	.compact svg {
		width: min(100%, 20rem, calc(clamp(10rem, 30vh, 16rem) * var(--ar)));
	}
	.gridline {
		stroke: var(--grid);
		stroke-width: 1.2;
	}
	.gridline.labelled {
		stroke: #9fbcd8;
		stroke-width: 1.6;
	}
	.tick {
		font-family: var(--digits);
		font-size: 16px;
		font-weight: 700;
		text-anchor: end;
		dominant-baseline: middle;
		fill: var(--ink);
	}
	.name {
		font-family: var(--hand);
		font-size: 18px;
		text-anchor: middle;
		fill: var(--ink);
	}
	.guide {
		stroke: var(--warn);
		stroke-width: 2.5;
		stroke-dasharray: 5 4;
	}
	.slot {
		fill: #fff6d6;
		stroke: var(--warn);
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}
	@media (max-height: 500px) {
		figcaption {
			font-size: 0.95rem;
		}
		svg,
		.compact svg {
			width: min(100%, calc(48vh * var(--ar)));
		}
	}
</style>
