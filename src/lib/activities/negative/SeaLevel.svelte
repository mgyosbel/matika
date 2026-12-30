<script lang="ts">
	import { formatValue, signedInt } from '$lib/math/negative';
	import { sketchCircle, sketchEllipse, sketchLine, sketchPath, sketchPolygon } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js sea-level scene showing altitude (+) above the waterline (0 m)
	 * and depth (−) below it. No device emoji: bird/kite above, boat at 0 m, fish below.
	 */
	let {
		values,
		min = -25,
		max = 25,
		step = 5,
		jump = null,
		reveal = false,
		showLabels = false,
		seed = 23
	}: {
		values: number[];
		min?: number;
		max?: number;
		step?: number;
		jump?: { from: number; delta: number } | null;
		reveal?: boolean;
		showLabels?: boolean;
		seed?: number;
	} = $props();

	const W = 330;
	const H = 256;
	const AXIS_X = 72;
	const TOP_Y = 24;
	const BOT_Y = 232;

	const clamped = (v: number) => Math.max(min, Math.min(max, v));
	const yOf = (v: number) => BOT_Y - ((clamped(v) - min) / (max - min)) * (BOT_Y - TOP_Y);
	const zeroY = $derived(yOf(0));
	const ticks = $derived(Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step));

	const axisLine = $derived(sketchLine(AXIS_X, TOP_Y - 8, AXIS_X, BOT_Y + 8, { seed, stroke: 'var(--ink)', strokeWidth: 2.5 }));
	const wavePath = $derived.by(() => {
		let d = `M ${AXIS_X} ${zeroY}`;
		for (let x = AXIS_X; x < W - 12; x += 28) {
			d += ` q 7 -4 14 0 t 14 0`;
		}
		return sketchPath(d, { seed: seed + 1, stroke: 'var(--ink)', strokeWidth: 2.5 });
	});

	function markerPaths(v: number, x: number, idx: number) {
		const y = yOf(v);
		if (v > 0) {
			// Simple hand-drawn kite / bird diamond above sea level.
			return sketchPolygon(
				[
					[x, y - 13],
					[x + 13, y],
					[x, y + 11],
					[x - 13, y]
				],
				{ seed: seed + 10 + idx, stroke: 'var(--ink)', strokeWidth: 2, fill: '#ffe27a', fillStyle: 'solid' }
			);
		}
		if (v === 0) {
			// Small boat sitting on the waterline.
			return [
				...sketchPolygon(
					[
						[x - 18, y - 2],
						[x + 18, y - 2],
						[x + 12, y + 9],
						[x - 12, y + 9]
					],
					{ seed: seed + 10 + idx, stroke: 'var(--ink)', strokeWidth: 2, fill: '#d6a46c', fillStyle: 'solid' }
				),
				...sketchLine(x, y - 2, x, y - 20, { seed: seed + 15 + idx, stroke: 'var(--ink)', strokeWidth: 2 }),
				...sketchPolygon(
					[
						[x, y - 20],
						[x + 14, y - 8],
						[x, y - 6]
					],
					{ seed: seed + 16 + idx, stroke: 'var(--ink)', strokeWidth: 1.8, fill: '#fffdf4', fillStyle: 'solid' }
				)
			];
		}
		// Simple hand-drawn fish below sea level.
		return [
			...sketchEllipse(x, y, 28, 16, { seed: seed + 10 + idx, stroke: 'var(--ink)', strokeWidth: 2, fill: '#8cb3d9', fillStyle: 'solid' }),
			...sketchPolygon(
				[
					[x - 13, y],
					[x - 24, y - 8],
					[x - 24, y + 8]
				],
				{ seed: seed + 17 + idx, stroke: 'var(--ink)', strokeWidth: 2, fill: '#8cb3d9', fillStyle: 'solid' }
			),
			...sketchCircle(x + 7, y - 2, 3, { seed: seed + 18 + idx, stroke: 'var(--ink)', fill: 'var(--ink)', fillStyle: 'solid' })
		];
	}

	const jumpPaths = $derived.by(() => {
		if (!jump) return [];
		const ax = 248;
		const y1 = yOf(jump.from);
		const y2 = yOf(jump.from + jump.delta);
		const up = jump.delta > 0;
		const d = up ? 1 : -1;
		return [
			...sketchLine(ax, y1, ax, y2 + d * 4, { seed: seed + 30, stroke: 'var(--ink)', strokeWidth: 2.5 }),
			...sketchPolygon(
				[
					[ax, y2 - d * 3],
					[ax - 7, y2 + d * 10],
					[ax + 7, y2 + d * 10]
				],
				{ seed: seed + 31, stroke: 'var(--ink)', strokeWidth: 2, fill: 'var(--ink)', fillStyle: 'solid' }
			)
		];
	});

	const aria = $derived(
		jump
			? `Nivel del mar: parte de ${signedInt(jump.from)}\u00a0m y ${jump.delta > 0 ? 'sube' : 'baja'} ${Math.abs(jump.delta)}\u00a0m`
			: `Nivel del mar con ${values.length === 1 ? 'una marca' : `${values.length} marcas`}`
	);
</script>

<svg class="sea" viewBox="0 0 {W} {H}" role="img" aria-label={aria}>
	<!-- Subtle sky and sea tint zones -->
	<rect x={AXIS_X} y={TOP_Y - 12} width={W - AXIS_X - 10} height={Math.max(0, zeroY - TOP_Y + 12)} fill="#f3f8fc" />
	<rect x={AXIS_X} y={zeroY} width={W - AXIS_X - 10} height={Math.max(0, BOT_Y - zeroY + 12)} fill="#d9e8f5" />

	<!-- Axis and waterline -->
	<Sketch paths={[...axisLine, ...wavePath]} />

	<!-- Axis ticks -->
	{#each ticks as t (t)}
		{@const y = yOf(t)}
		{@const show = t === 0 || t === min || t === max || Math.abs(t) % (step * 2) === 0 || values.includes(t)}
		<line class={['tick', { zero: t === 0 }]} x1={AXIS_X - (show ? 10 : 5)} y1={y} x2={AXIS_X} y2={y} />
		{#if show}
			<text class={['lbl', { zero: t === 0 }]} x={AXIS_X - 14} y={y + 6}>{signedInt(t)}</text>
		{/if}
	{/each}

	<!-- Sea level label -->
	<text class="sea-note" x={W - 14} y={zeroY + 20} text-anchor="end">nivel del mar</text>

	<!-- Objects & guidelines -->
	{#each values as v, i (i)}
		{@const x = values.length === 1 ? 172 : 148 + (i % 2) * 58}
		{@const y = yOf(v)}
		{@const tagY = v === 0 ? y - 10 : y + 6}
		<line class="guide" x1={AXIS_X} y1={y} x2={x - 16} y2={y} />
		<Sketch paths={markerPaths(v, x, i)} />
		{#if showLabels || reveal}
			<text class="tag" x={x + 24} y={tagY}>{formatValue(v, 'sea')}</text>
		{:else if !jump}
			<text class="tag q" x={x + 24} y={tagY}>?</text>
		{/if}
	{/each}

	{#if jump}
		{@const yTo = yOf(jump.from + jump.delta)}
		<Sketch paths={jumpPaths} />
		<text class="jump-lbl" x={260} y={(yOf(jump.from) + yTo) / 2 + 6}>{signedInt(jump.delta)}</text>
		{#if reveal}
			<line class="guide" x1={AXIS_X} y1={yTo} x2={240} y2={yTo} />
			<text class="tag" x={200} y={yTo + 6} text-anchor="end">{formatValue(jump.from + jump.delta, 'sea')}</text>
		{/if}
	{/if}

	<text class="unit" x={AXIS_X - 14} y={14}>m</text>
</svg>

<style>
	.sea {
		width: auto;
		height: clamp(8.5rem, 48cqb, 17rem);
		max-width: 100%;
	}
	.tick {
		stroke: var(--ink);
		stroke-width: 1.8;
	}
	.tick.zero {
		stroke-width: 3;
	}
	.guide {
		stroke: var(--ink);
		stroke-width: 1.6;
		stroke-dasharray: 4 4;
		opacity: 0.7;
	}
	.lbl {
		font-family: var(--digits);
		font-size: 16px;
		font-weight: 600;
		fill: var(--ink);
		text-anchor: end;
	}
	.lbl.zero {
		font-size: 18px;
		font-weight: 700;
	}
	.sea-note {
		font-family: var(--hand);
		font-size: 14px;
		font-weight: 700;
		fill: var(--ink);
		opacity: 0.85;
	}
	.tag {
		font-family: var(--digits);
		font-size: 17px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: start;
	}
	.tag.q {
		font-size: 22px;
		fill: var(--warn);
	}
	.jump-lbl {
		font-family: var(--digits);
		font-size: 17px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: start;
	}
	.unit {
		font-family: var(--digits);
		font-size: 15px;
		font-weight: 700;
		fill: var(--pencil);
		text-anchor: end;
	}
	@media (max-height: 500px) {
		.sea {
			height: min(64vh, 13.5rem);
		}
	}
</style>
