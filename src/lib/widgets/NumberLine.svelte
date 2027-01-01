<script lang="ts">
	import { sketchCircle, sketchLine } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A number line of 11 ticks `step` apart from `from`, drawn in a scalable SVG.
	 * `labels`: which ticks show their number (`hole` never does: it shows "?", or its number on `reveal`).
	 * `marks`: numbers dotted and labelled above the line; they need not sit on a tick.
	 */
	let {
		from,
		step,
		labels = 'all',
		hole = null,
		reveal = false,
		marks = []
	}: {
		from: number;
		step: number;
		labels?: 'all' | 'ends' | 'ends-mid';
		hole?: number | null;
		reveal?: boolean;
		marks?: number[];
	} = $props();

	const W = 640;
	const X0 = 30;
	const GAP = (W - 2 * X0) / 10;
	const Y = 70;
	const x = (value: number) => X0 + ((value - from) / step) * GAP;
	const ticks = Array.from({ length: 11 }, (_, i) => i);

	const shown = (i: number) => labels === 'all' || i === 0 || i === 10 || (labels === 'ends-mid' && i === 5);
	const line = sketchLine(X0 - 16, Y, W - X0 + 16, Y, { seed: 3, stroke: 'var(--ink)', strokeWidth: 2.5 });
	const tick = (i: number) => sketchLine(x(from + i * step), Y - 12, x(from + i * step), Y + 12, { seed: 10 + i, stroke: 'var(--ink)', strokeWidth: 2 });
	/** Marks close to the previous one go higher so their labels don't overlap. */
	const markY = (k: number) => (k > 0 && x(marks[k]) - x(marks[k - 1]) < 34 && k % 2 === 1 ? 10 : 34);
</script>

<svg class="number-line" viewBox="0 0 {W} 130" role="img" aria-label="Recta numérica del {from} al {from + 10 * step}">
	<Sketch paths={line} />
	{#each ticks as i (i)}
		<Sketch paths={tick(i)} />
		{#if i === hole}
			<Sketch paths={sketchCircle(x(from + i * step), Y, 16, { seed: 99, stroke: 'var(--warn)', fill: 'var(--warn-soft)', fillStyle: 'solid' })} />
			<text class="hole" x={x(from + i * step)} y={Y + 46}>{reveal ? from + i * step : '?'}</text>
		{:else if shown(i)}
			<text x={x(from + i * step)} y={Y + 46}>{from + i * step}</text>
		{/if}
	{/each}
	{#each marks as m, k (k)}
		<Sketch paths={sketchCircle(x(m), Y, 14, { seed: m, stroke: 'var(--units)', fill: '#c3d6f7', fillStyle: 'solid' })} />
		<text class="mark" x={x(m)} y={markY(k) + 6}>{m}</text>
	{/each}
</svg>

<style>
	.number-line {
		width: min(100%, 40rem);
	}
	text {
		font-family: var(--digits);
		font-size: 32px;
		font-weight: 700;
		text-anchor: middle;
		fill: var(--ink);
	}
	.hole {
		fill: var(--warn);
		font-size: 38px;
	}
	.mark {
		fill: var(--units);
	}
</style>
