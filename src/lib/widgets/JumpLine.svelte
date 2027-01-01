<script lang="ts">
	import { signed } from '$lib/math/format';
	import type { Jump } from '$lib/math/mental';
	import { sketchCircle, sketchLine, sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { layoutPoints } from './jump-line';

	/**
	 * An empty number line with jumps drawn as arrowed arcs, each labelled with its signed size (+2, −1).
	 * A jump that turns back is drawn below the line. `hidden` shows its point as "?" (or its number on `reveal`);
	 * `sizes: false` leaves the jumps unlabelled.
	 */
	let {
		jumps,
		hidden = null,
		reveal = false,
		sizes = true
	}: { jumps: Jump[]; hidden?: number | null; reveal?: boolean; sizes?: boolean } = $props();

	const W = 640;
	const Y = 100;
	const UP = 62;
	const DOWN = 34;
	const xs = $derived(layoutPoints(jumps.flatMap((j) => [j.from, j.to]), 50, W - 50, 76));
	const forward = (j: Jump) => j.to > j.from;
	const below = $derived(jumps.map((j, i) => i > 0 && forward(j) !== forward(jumps[i - 1])));
	const H = $derived(below.some(Boolean) ? Y + 58 + DOWN + 30 : Y + 50);
	const points = $derived([...xs.keys()]);

	function arc(j: Jump, i: number, down: boolean) {
		const [x0, x1] = [xs.get(j.from)!, xs.get(j.to)!];
		const y = down ? Y + 58 : Y - 6;
		const h = down ? DOWN : Math.min(UP, 20 + Math.abs(x1 - x0) / 3);
		const cy = down ? y + 2 * h : y - 2 * h;
		const cx = (x0 + x1) / 2;
		// Arrowhead along the curve's end tangent (from the control point to the end).
		const len = Math.hypot(x1 - cx, y - cy);
		const [ux, uy] = [(x1 - cx) / len, (y - cy) / len];
		const head = (turn: number) => {
			const c = Math.cos(turn);
			const s = Math.sin(turn);
			return [x1 - 16 * (ux * c - uy * s), y - 16 * (ux * s + uy * c)];
		};
		const [a, b] = [head(0.45), head(-0.45)];
		const opts = { seed: 20 + i, stroke: 'var(--ink)', strokeWidth: 2.5 };
		return {
			paths: [
				...sketchPath(`M ${x0} ${y} Q ${cx} ${cy} ${x1} ${y}`, opts),
				...sketchLine(x1, y, a[0], a[1], opts),
				...sketchLine(x1, y, b[0], b[1], opts)
			],
			lx: cx,
			ly: down ? y + h + 26 : y - h - 8
		};
	}

	const arcs = $derived(jumps.map((j, i) => arc(j, i, below[i])));
	const line = $derived(sketchLine(16, Y, W - 16, Y, { seed: 3, stroke: 'var(--ink)', strokeWidth: 2.5 }));
	const label = (v: number) => (v === hidden && !reveal ? '?' : String(v));
</script>

<svg class="jump-line" viewBox="0 0 {W} {H}" role="img" aria-label="Recta numérica con saltos">
	<Sketch paths={line} />
	{#each points as v, i (v)}
		{#if v === hidden}
			<Sketch paths={sketchCircle(xs.get(v)!, Y + 34, 42, { seed: 99, stroke: 'var(--warn)', fill: 'var(--warn-soft)', fillStyle: 'solid' })} />
		{/if}
		<Sketch paths={sketchLine(xs.get(v)!, Y - 10, xs.get(v)!, Y + 10, { seed: 40 + i, stroke: 'var(--ink)', strokeWidth: 2 })} />
		<text class={{ hole: v === hidden }} x={xs.get(v)} y={Y + 45}>{label(v)}</text>
	{/each}
	{#each arcs as a, i (i)}
		<Sketch paths={a.paths} />
		{#if sizes}<text class="size" x={a.lx} y={a.ly}>{signed(jumps[i].to - jumps[i].from)}</text>{/if}
	{/each}
</svg>

<style>
	.jump-line {
		width: min(100%, 40rem);
	}
	text {
		font-family: var(--digits);
		font-size: 30px;
		font-weight: 700;
		text-anchor: middle;
		fill: var(--ink);
	}
	.size {
		fill: var(--pencil);
	}
	.hole {
		fill: var(--warn);
	}
</style>
