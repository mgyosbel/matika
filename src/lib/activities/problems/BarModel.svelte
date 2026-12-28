<script lang="ts">
	import type { BarModel, Cell } from '$lib/math/problems';
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A hand-drawn bar model, roughly to scale. Part–part–whole: the whole bar on top and its two parts below, lined
	 * up. Comparison: each bar named on its left, the shorter one followed by the difference, dashed, so both rows
	 * end together. Every bar carries its number, a ?, or (for `blank`) an empty box with `filled` typed in it.
	 * The result of step 1 of a two-step story (role m) shows `mid`.
	 */
	let {
		model,
		reveal = false,
		blank = null,
		filled = null,
		seed = 1,
		mid = '?',
		width = 440,
		row = 50
	}: {
		model: BarModel;
		reveal?: boolean;
		blank?: 'x' | 'y' | null;
		filled?: number | null;
		seed?: number;
		mid?: string;
		/** The drawing's width: narrower for two bar models side by side, so their numbers stay big. */
		width?: number;
		/** The height of each bar: lower for two bar models, so a whole two-step Step fits. */
		row?: number;
	} = $props();

	const W = $derived(width);
	const ROW = $derived(row);
	const GAP = $derived(Math.round((row * 16) / 50));
	const MIN = 70;
	const NAMES = 92;
	const L = $derived(model.kind === 'compare' ? NAMES : 4);
	const T = $derived(W - L - 4);
	const H = $derived(2 * ROW + GAP + 8);

	/** The width of a part of `total`, kept wide enough for its label, and short of the whole. */
	const part = (v: number, total: number) => Math.min(T - MIN, Math.max(MIN, Math.round((T * v) / total)));

	type Box = { x: number; y: number; w: number; cell: Cell; dashed?: boolean };
	const boxes = $derived.by((): Box[] => {
		const y2 = 4 + ROW + GAP;
		if (model.kind === 'ppw') {
			const w1 = part(model.parts[0].value, model.whole.value);
			return [
				{ x: L, y: 4, w: T, cell: model.whole },
				{ x: L, y: y2, w: w1, cell: model.parts[0] },
				{ x: L + w1, y: y2, w: T - w1, cell: model.parts[1] }
			];
		}
		const ws = part(model.rows[1].cell.value, model.rows[0].cell.value);
		return [
			{ x: L, y: 4, w: T, cell: model.rows[0].cell },
			{ x: L, y: y2, w: ws, cell: model.rows[1].cell },
			{ x: L + ws, y: y2, w: T - ws, cell: model.diff, dashed: true }
		];
	});

	const paths = $derived(
		boxes.flatMap((b, i) => (b.dashed ? [] : sketchRect(b.x, b.y, b.w, ROW, { seed: seed + i, stroke: 'var(--ink)', strokeWidth: 2.5 })))
	);

	/** A bar's text, or null for the blank box. */
	function label(c: Cell): string | null {
		if (reveal && (c.role === 'q' || c.role === 'm')) return String(c.value);
		if (c.role === 'q') return '?';
		if (c.role === 'm') return mid;
		return c.role === blank ? null : String(c.value);
	}
	const describe = $derived(
		boxes.map((b) => label(b.cell) ?? 'hueco').join(', ')
	);
</script>

<svg viewBox="0 0 {W} {H}" role="img" aria-label="Barras: {describe}">
	<Sketch {paths} />
	{#each boxes.filter((b) => b.dashed) as b, i (i)}
		<rect class="diff" x={b.x + 2} y={b.y + 1} width={b.w - 3} height={ROW - 2} />
	{/each}
	{#if model.kind === 'compare'}
		{#each model.rows as r, i (i)}
			<text class="name" x={NAMES - 10} y={4 + i * (ROW + GAP) + ROW / 2}>{r.name}</text>
		{/each}
	{/if}
	{#each boxes as b, i (i)}
		{@const t = label(b.cell)}
		{#if t === null}
			<rect class="blank" x={b.x + b.w / 2 - 30} y={b.y + 7} width="60" height={ROW - 14} rx="6" />
			<text class="num" x={b.x + b.w / 2} y={b.y + ROW / 2}>{reveal ? b.cell.value : (filled ?? '')}</text>
		{:else}
			<text class={['num', { q: t === '?', tag: b.cell.role === 'm' && Number.isNaN(Number(t)) && t !== '?' }]} x={b.x + b.w / 2} y={b.y + ROW / 2}>{t}</text>
		{/if}
	{/each}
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
	.diff {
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
