<script lang="ts">
	import { anglePoints, cornersOf, kindOf, measure, type Ang, type AngleShape, type Pt } from '$lib/math/angles';
	import { sketchLine, sketchPolygon } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * One hand-drawn angle in a 200×200 box, always at the same scale: its two sides from a dot at the
	 * vertex and a small arc showing its opening. Or a shape with one corner marked by a thick arc.
	 * With `clue`, a right angle gets its square-corner mark instead of the arc.
	 */
	let {
		angle,
		shape,
		corner,
		clue = false,
		seed = 1,
		size = 'min(clamp(10rem, 44cqi, 20rem), 70cqb)'
	}: {
		angle?: Ang;
		shape?: AngleShape;
		corner?: number;
		clue?: boolean;
		seed?: number;
		size?: string;
	} = $props();

	const INK = 'var(--ink)';
	const MARK = '#d0402b';

	const unit = (p: Pt, q: Pt): Pt => {
		const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
		return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
	};
	/** The opening's arc at v, or its square-corner mark when it is a right angle and `square` is set. */
	function mark(v: Pt, a: Pt, b: Pt, r: number, square: boolean): string {
		const u = unit(v, a);
		const w = unit(v, b);
		if (square && kindOf(measure(v, a, b)) === 'recto') {
			const k = r * 0.8;
			return `M${v[0] + k * u[0]} ${v[1] + k * u[1]} L${v[0] + k * (u[0] + w[0])} ${v[1] + k * (u[1] + w[1])} L${v[0] + k * w[0]} ${v[1] + k * w[1]}`;
		}
		const sweep = u[0] * w[1] - u[1] * w[0] >= 0 ? 1 : 0;
		return `M${v[0] + r * u[0]} ${v[1] + r * u[1]} A${r} ${r} 0 0 ${sweep} ${v[0] + r * w[0]} ${v[1] + r * w[1]}`;
	}

	const pts = $derived(angle ? anglePoints(angle) : null);
	const sides = $derived(
		pts
			? [
					...sketchLine(...pts.v, ...pts.a, { seed, stroke: INK, strokeWidth: 4, roughness: 0.7 }),
					...sketchLine(...pts.v, ...pts.b, { seed: seed + 1, stroke: INK, strokeWidth: 4, roughness: 0.7 })
				]
			: []
	);

	const corners = $derived(shape ? cornersOf(shape) : []);
	const shapePaths = $derived(shape ? sketchPolygon(corners, { seed, stroke: INK, strokeWidth: 3, fill: '#e8eef8', fillStyle: 'solid', roughness: 0.8 }) : []);
	const cornerMark = $derived.by(() => {
		if (!shape || corner === undefined) return '';
		const n = corners.length;
		return mark(corners[corner], corners[(corner + 1) % n], corners[(corner + n - 1) % n], 24, clue);
	});
</script>

<svg viewBox="-110 -110 220 220" style:width={size} role="img" aria-label={shape ? 'figura con un ángulo marcado' : 'ángulo'}>
	{#if pts}
		<path class={['arc', { clue }]} d={mark(pts.v, pts.a, pts.b, 22, clue)} />
		<Sketch paths={sides} />
		<circle cx={pts.v[0]} cy={pts.v[1]} r="5" fill={INK} />
	{/if}
	{#if shape}
		<Sketch paths={shapePaths} />
		<path class="corner" d={cornerMark} />
		{#if corner !== undefined}<circle cx={corners[corner][0]} cy={corners[corner][1]} r="6" fill={MARK} />{/if}
	{/if}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	.arc {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.arc.clue {
		stroke: #d0402b;
		stroke-width: 3.5;
	}
	.corner {
		fill: none;
		stroke: #d0402b;
		stroke-width: 6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
