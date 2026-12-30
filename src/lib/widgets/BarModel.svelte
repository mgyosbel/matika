<script lang="ts">
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A hand-drawn bar model, roughly to scale. Each row is a bar of cells (parts, equal pieces, or a
	 * comparison row with a dashed difference), optionally named on the left and totalled on the right.
	 * Shared by S9, S10 and X12.
	 */
	export type BarCell = {
		/** Proportional value used to size this segment. */
		value: number;
		/** Text shown inside the cell, empty string for none, or null for a blank input box. */
		label: string | null;
		/** Draw a dashed outline instead of a hand-drawn rect (e.g. comparison difference or remainder). */
		dashed?: boolean;
		/** Highlight as a question mark (`?`). */
		q?: boolean;
		/** Style as a text tag (e.g. «paso 1»). */
		tag?: boolean;
		/** Text shown inside the blank input box when `label` is null. */
		fill?: string;
		/** Explicit font size in SVG units. */
		fontSize?: number;
	};

	export type BarRow = {
		name?: string;
		cells: BarCell[];
		/** If set, draw one outer bar with dashed internal splits and `= {total}` on the right. */
		total?: string;
	};

	let {
		rows,
		ariaLabel,
		footer = '',
		seed = 1,
		width = 440,
		row = 50,
		nameWidth = 84,
		minCellWidth = 56
	}: {
		rows: BarRow[];
		ariaLabel: string;
		footer?: string;
		seed?: number;
		width?: number;
		row?: number;
		nameWidth?: number;
		minCellWidth?: number;
	} = $props();

	const named = $derived(rows.some((r) => !!r.name));
	const totalled = $derived(rows.some((r) => r.total !== undefined));
	const L = $derived(named ? nameWidth : 4);
	const R = $derived(totalled ? 70 : 4);
	const T = $derived(width - L - R);
	const GAP = $derived(Math.round((row * 16) / 50));
	const ASK = $derived(footer ? 34 : 0);
	const H = $derived(rows.length * row + (rows.length - 1) * GAP + 8 + ASK);
	const scale = $derived(Math.max(...rows.map((r) => r.cells.reduce((t, c) => t + c.value, 0))));

	type Box = { x: number; y: number; w: number; cell: BarCell };
	const laidOut = $derived(
		rows.map((r, i) => {
			const y = 4 + i * (row + GAP);
			const total = r.cells.reduce((t, c) => t + c.value, 0);
			const rw = Math.round((T * total) / scale);
			let ws = r.cells.map((c) => (rw * c.value) / total);
			// Two unequal parts: keep both wide enough for their label.
			if (r.cells.length === 2 && r.cells[0].value !== r.cells[1].value) {
				const w0 = Math.min(rw - minCellWidth, Math.max(minCellWidth, Math.round(ws[0])));
				ws = [w0, rw - w0];
			}
			let x = L;
			const boxes: Box[] = ws.map((w, j) => {
				const b = { x, y, w, cell: r.cells[j] };
				x += w;
				return b;
			});
			return { y, rw, boxes, total: r.total, name: r.name };
		})
	);

	const paths = $derived(
		laidOut.flatMap((r, i) =>
			r.total !== undefined
				? sketchRect(L, r.y, r.rw, row, {
						seed: seed + 10 * i,
						stroke: 'var(--ink)',
						strokeWidth: 2.5
					})
				: r.boxes.flatMap((b, j) =>
						b.cell.dashed
							? []
							: sketchRect(b.x, b.y, b.w, row, {
									seed: seed + 10 * i + j,
									stroke: 'var(--ink)',
									strokeWidth: 2.5
								})
					)
		)
	);
</script>

<svg viewBox="0 0 {width} {H}" role="img" aria-label="Barras: {ariaLabel}">
	<Sketch {paths} />
	{#each laidOut as r, i (i)}
		{#if r.total !== undefined}
			{#each r.boxes.slice(1) as b, j (j)}
				<line class="split" x1={b.x} y1={b.y + 3} x2={b.x} y2={b.y + row - 3} />
			{/each}
			<text class="num" x={L + r.rw + R / 2} y={r.y + row / 2}>= {r.total}</text>
		{/if}
		{#if r.name}
			<text class="name" x={L - 10} y={r.y + row / 2}>{r.name}</text>
		{/if}
		{#each r.boxes as b, j (j)}
			{#if b.cell.dashed}
				<rect class="rest" x={b.x + 2} y={b.y + 1} width={Math.max(0, b.w - 3)} height={row - 2} />
			{/if}
			{#if b.cell.label === null}
				<rect class="blank" x={b.x + b.w / 2 - 30} y={b.y + 7} width="60" height={row - 14} rx="6" />
				<text class="num" x={b.x + b.w / 2} y={b.y + row / 2}>{b.cell.fill ?? ''}</text>
			{:else if b.cell.label}
				<text
					class={['num', { q: b.cell.q, tag: b.cell.tag }]}
					x={b.x + b.w / 2}
					y={b.y + row / 2}
					style={b.cell.fontSize ? `font-size: ${b.cell.fontSize}px` : undefined}
				>
					{b.cell.label}
				</text>
			{/if}
		{/each}
	{/each}
	{#if footer}
		<text class="ask" x={width / 2} y={H - ASK / 2}>{footer}</text>
	{/if}
</svg>

<style>
	svg {
		width: 100%;
		max-width: 26rem;
		height: auto;
		display: block;
	}
	text {
		dominant-baseline: central;
		fill: var(--ink);
	}
	.num {
		font-family: var(--digits);
		font-size: 28px;
		font-weight: 700;
		text-anchor: middle;
	}
	.q {
		font-size: 32px;
	}
	.tag {
		font-family: inherit;
		font-size: 22px;
		font-weight: 400;
	}
	.name {
		font-size: 20px;
		text-anchor: end;
	}
	.ask {
		font-size: 22px;
		text-anchor: middle;
	}
	.split {
		stroke: var(--ink);
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}
	.rest {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
		stroke-dasharray: 9 7;
	}
	.blank {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}
</style>
