<script lang="ts">
	import { signedInt } from '$lib/math/negative';
	import { sketchCircle, sketchLine, sketchPath, sketchPolygon } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Horizontal Rough.js number line extending left of 0, with arrows on both ends,
	 * emphasized 0 tick, evenly spaced ticks, optional dots (`marks`), unknown (`hole`),
	 * and arrowed jump arc (`jump`).
	 */
	let {
		min = -6,
		max = 6,
		step = 1,
		marks = [],
		hole = null,
		reveal = false,
		jump = null,
		showJumpTarget = true,
		showDirection = false,
		hideLabels = false,
		seed = 5
	}: {
		min?: number;
		max?: number;
		step?: number;
		marks?: number[];
		hole?: number | null;
		reveal?: boolean;
		jump?: { from: number; delta: number } | null;
		showJumpTarget?: boolean;
		showDirection?: boolean;
		hideLabels?: boolean;
		seed?: number;
	} = $props();

	const W = 640;
	const X0 = 44;
	const X1 = W - 44;
	const Y = $derived(jump ? 104 : 66);
	const H = $derived(showDirection ? Y + 82 : Y + 58);

	const ticks = $derived(Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step));
	const xOf = (v: number) => X0 + ((v - min) / (max - min)) * (X1 - X0);

	const baseLine = $derived([
		...sketchLine(16, Y, W - 16, Y, { seed, stroke: 'var(--ink)', strokeWidth: 2.5 }),
		// Left arrowhead
		...sketchPolygon(
			[
				[14, Y],
				[26, Y - 7],
				[26, Y + 7]
			],
			{ seed: seed + 1, stroke: 'var(--ink)', strokeWidth: 2, fill: 'var(--ink)', fillStyle: 'solid' }
		),
		// Right arrowhead
		...sketchPolygon(
			[
				[W - 14, Y],
				[W - 26, Y - 7],
				[W - 26, Y + 7]
			],
			{ seed: seed + 2, stroke: 'var(--ink)', strokeWidth: 2, fill: 'var(--ink)', fillStyle: 'solid' }
		)
	]);

	const arcData = $derived.by(() => {
		if (!jump) return null;
		const x0 = xOf(jump.from);
		const x1 = xOf(jump.from + jump.delta);
		const cx = (x0 + x1) / 2;
		const h = Math.min(62, Math.max(28, Math.abs(x1 - x0) / 3));
		const cy = Y - 2 * h;
		const len = Math.hypot(x1 - cx, Y - 8 - cy) || 1;
		const [ux, uy] = [(x1 - cx) / len, (Y - 8 - cy) / len];
		const head = (turn: number) => {
			const c = Math.cos(turn);
			const s = Math.sin(turn);
			return [x1 - 14 * (ux * c - uy * s), Y - 8 - 14 * (ux * s + uy * c)] as const;
		};
		const [a, b] = [head(0.45), head(-0.45)];
		const opts = { seed: seed + 40, stroke: 'var(--ink)', strokeWidth: 2.6 };
		return {
			paths: [
				...sketchPath(`M ${x0} ${Y - 8} Q ${cx} ${cy} ${x1} ${Y - 8}`, opts),
				...sketchLine(x1, Y - 8, a[0], a[1], opts),
				...sketchLine(x1, Y - 8, b[0], b[1], opts)
			],
			lx: cx,
			ly: Y - h - 8
		};
	});

	const labelEvery = $derived(ticks.length > 15 ? 2 : 1);
	const showTickLabel = (v: number, i: number) => {
		if (v === hole) return true;
		if (hideLabels) return v === 0 || v === min || v === max;
		return v === 0 || v === min || v === max || i % labelEvery === 0;
	};
</script>

<svg class="signed-line" viewBox="0 0 {W} {H}" role="img" aria-label="Recta numérica de {signedInt(min)} a {signedInt(max)}">
	<Sketch paths={baseLine} />

	{#each ticks as v, i (v)}
		{@const x = xOf(v)}
		{@const isZero = v === 0}
		<line class={['tick', { zero: isZero }]} x1={x} y1={Y - (isZero ? 18 : 11)} x2={x} y2={Y + (isZero ? 18 : 11)} />
		{#if v === hole}
			<Sketch paths={sketchCircle(x, Y, 22, { seed: 99, stroke: 'var(--warn)', strokeWidth: 2.5, fill: 'var(--warn-soft)', fillStyle: 'solid' })} />
			<text class="hole" {x} y={Y + 46}>{reveal ? signedInt(v) : '?'}</text>
		{:else if showTickLabel(v, i)}
			<text class={['lbl', { zero: isZero }]} {x} y={Y + 42}>{signedInt(v)}</text>
		{/if}
	{/each}

	{#each marks as m, k (m)}
		{@const x = xOf(m)}
		<Sketch paths={sketchCircle(x, Y, 20, { seed: 60 + k, stroke: 'var(--ink)', strokeWidth: 2.2, fill: '#ffe27a', fillStyle: 'solid' })} />
	{/each}

	{#if jump}
		<Sketch paths={sketchCircle(xOf(jump.from), Y, 18, { seed: 70, stroke: 'var(--ink)', strokeWidth: 2.2, fill: '#dce6f5', fillStyle: 'solid' })} />
		{#if showJumpTarget}
			<Sketch
				paths={sketchCircle(xOf(jump.from + jump.delta), Y, 20, { seed: 71, stroke: 'var(--ink)', strokeWidth: 2.4, fill: '#ffe27a', fillStyle: 'solid' })}
			/>
		{/if}
	{/if}

	{#if arcData}
		<Sketch paths={arcData.paths} />
		<text class="jump-lbl" x={arcData.lx} y={arcData.ly}>{signedInt(jump!.delta)}</text>
	{/if}

	{#if showDirection}
		<text class="dir" x={X0 + 6} y={Y + 72} text-anchor="start">← menor</text>
		<text class="dir" x={X1 - 6} y={Y + 72} text-anchor="end">mayor →</text>
	{/if}
</svg>

<style>
	.signed-line {
		width: min(100%, 42rem);
		max-height: clamp(6.5rem, 32cqb, 12.5rem);
	}
	.tick {
		stroke: var(--ink);
		stroke-width: 2.2;
	}
	.tick.zero {
		stroke-width: 4;
	}
	.lbl {
		font-family: var(--digits);
		font-size: 24px;
		font-weight: 700;
		text-anchor: middle;
		fill: var(--ink);
	}
	.lbl.zero {
		font-size: 28px;
	}
	.hole {
		font-family: var(--digits);
		font-size: 28px;
		font-weight: 700;
		text-anchor: middle;
		fill: var(--warn);
	}
	.jump-lbl {
		font-family: var(--digits);
		font-size: 28px;
		font-weight: 700;
		text-anchor: middle;
		fill: var(--ink);
	}
	.dir {
		font-family: var(--hand);
		font-size: 22px;
		font-weight: 700;
		fill: var(--pencil);
	}
</style>
