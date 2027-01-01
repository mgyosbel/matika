<script lang="ts" module>
	import type { LongThing, MeasuringUnit } from '$lib/math/measure';

	/** One row of a length picture: a thing from x to x + w, or units at xs (each w wide), in viewBox px. */
	export type LengthRow = {
		label?: string;
		thing?: { t: LongThing; x: number; w: number };
		units?: { u: MeasuringUnit; xs: number[]; w: number; numbers?: boolean };
	};
</script>

<script lang="ts">
	import { longThing, unitPart } from './draw';
	import Parts from './Parts.svelte';

	let {
		rows,
		width,
		grid = 0,
		lines = [],
		dashed = false,
		label = 'Medidas'
	}: {
		rows: LengthRow[];
		/** Widest row, in px. */
		width: number;
		/** Draws squared paper with this square size. */
		grid?: number;
		/** Vertical start lines at these x. */
		lines?: number[];
		dashed?: boolean;
		label?: string;
	} = $props();

	const LABEL = $derived(rows.some((r) => r.label) ? 64 : 0);
	const ROW = 48;
	const H = 24;
	const height = $derived(rows.length * ROW + (rows.some((r) => r.units?.numbers) ? 14 : 0));
	const total = $derived(LABEL + width + 12);
</script>

<svg viewBox="-6 -4 {total} {height + 8}" role="img" aria-label={label} style:max-width="{total * 1.3}px">
	{#if grid}
		{#each Array.from({ length: Math.floor(width / grid) + 1 }, (_, i) => i) as i (i)}
			<line x1={LABEL + i * grid} y1="0" x2={LABEL + i * grid} y2={height} class="grid" />
		{/each}
		{#each Array.from({ length: Math.floor((height - (ROW - H)) / grid) + 1 }, (_, i) => i) as i (i)}
			<line x1={LABEL} y1={(ROW - H) / 2 + i * grid} x2={LABEL + Math.floor(width / grid) * grid} y2={(ROW - H) / 2 + i * grid} class="grid" />
		{/each}
	{/if}
	{#each lines as x, i (i)}
		<line x1={LABEL + x} y1="0" x2={LABEL + x} y2={height} class={['start', { dashed }]} />
	{/each}
	{#each rows as row, r (r)}
		{@const y = r * ROW + (ROW - H) / 2}
		{#if row.label}
			<text x={LABEL - 6} y={y + H / 2 + 5} text-anchor="end" class="label">{row.label}</text>
		{/if}
		{#if row.thing}
			<g transform="translate({LABEL} 0)">
				<Parts parts={longThing(row.thing.t, row.thing.x, y, row.thing.w, H)} seed={r * 7 + 1} />
			</g>
		{/if}
		{#if row.units}
			{@const u = row.units}
			<g transform="translate({LABEL} 0)">
				{#each u.xs as x, i (i)}
					<Parts
						parts={unitPart(u.u, x, y + (u.xs.length > 1 && u.xs[1] - u.xs[0] < u.w - 0.5 ? (i % 2 ? 4 : -4) : 0), u.w, H)}
						seed={r * 31 + i * 3 + 1}
						width={1.6}
					/>
					{#if u.numbers}
						<text x={x + u.w / 2} y={y + H + 16} text-anchor="middle" class="num">{i + 1}</text>
					{/if}
				{/each}
			</g>
		{/if}
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
		margin: 0 auto;
		overflow: visible;
	}
	.grid {
		stroke: #c8ccd4;
		stroke-width: 0.8;
	}
	.start {
		stroke: var(--ink, #222);
		stroke-width: 2.5;
	}
	.start.dashed {
		stroke-dasharray: 5 4;
		stroke-width: 2;
	}
	.label {
		font-size: 14px;
		fill: var(--ink, #222);
	}
	.num {
		font-family: var(--digits);
		font-size: 13px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
</style>
