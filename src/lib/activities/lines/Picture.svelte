<script lang="ts">
	import { linePath, meetPoint, segmentsMeet, sidesOf, type LineDraw, type Pair, type Pt, type Seg, type SideShape } from '$lib/math/lines';
	import { sketchLine, sketchPath, sketchPolygon, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * One hand-drawn picture of lines in a 200×200 box: a line, a pair of segments (on squared
	 * paper with `grid`) or a shape with two marked sides labelled a and b. With `clue`, it draws
	 * what decides the answer: the same distance between parallels, the square-corner mark of
	 * perpendiculars, secants extended until they meet, or a shape's square corners and parallel marks.
	 */
	let {
		line,
		pair,
		shape,
		sides,
		grid = false,
		clue = false,
		seed = 1,
		size = 'min(clamp(10rem, 44cqi, 20rem), 70cqb)'
	}: {
		line?: LineDraw;
		pair?: Pair;
		shape?: SideShape;
		sides?: [number, number];
		grid?: boolean;
		clue?: boolean;
		seed?: number;
		size?: string;
	} = $props();

	const INK = 'var(--ink)';
	const MARK = '#d0402b';
	const opts = $derived({ seed, stroke: INK, strokeWidth: 4, roughness: 0.9 });

	const unit = (x: number, y: number): Pt => {
		const l = Math.hypot(x, y) || 1;
		return [x / l, y / l];
	};
	/** From p, the direction to the farther end of s. */
	const away = (p: Pt, s: Seg): Pt => {
		const d1 = Math.hypot(s[0] - p[0], s[1] - p[1]);
		const d2 = Math.hypot(s[2] - p[0], s[3] - p[1]);
		return d1 > d2 ? unit(s[0] - p[0], s[1] - p[1]) : unit(s[2] - p[0], s[3] - p[1]);
	};
	/** The square-corner mark where two lines meet. */
	const corner = (p: Pt, u: Pt, v: Pt, k = 16) =>
		`M${p[0] + k * u[0]} ${p[1] + k * u[1]} L${p[0] + k * (u[0] + v[0])} ${p[1] + k * (u[1] + v[1])} L${p[0] + k * v[0]} ${p[1] + k * v[1]}`;
	/** A small arrowhead (or two) at a side's middle, pointing along it: the parallel mark. */
	const arrows = (s: Seg, count: number) => {
		const u = unit(s[2] - s[0], s[3] - s[1]);
		const n: Pt = [-u[1], u[0]];
		const m: Pt = [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2];
		return Array.from({ length: count }, (_, i) => {
			const c: Pt = [m[0] + u[0] * 8 * i, m[1] + u[1] * 8 * i];
			return `M${c[0] - 8 * u[0] + 7 * n[0]} ${c[1] - 8 * u[1] + 7 * n[1]} L${c[0]} ${c[1]} L${c[0] - 8 * u[0] - 7 * n[0]} ${c[1] - 8 * u[1] - 7 * n[1]}`;
		}).join(' ');
	};

	const gridLines = Array.from({ length: 11 }, (_, i) => -100 + 20 * i);

	const pairPaths = $derived(pair ? [...sketchLine(...pair.a, opts), ...sketchLine(...pair.b, { ...opts, seed: seed + 1 })] : []);

	/** Clue marks for a pair, as plain SVG path data. */
	const pairClue = $derived.by(() => {
		if (!pair || !clue) return null;
		const { a, b, rel } = pair;
		if (rel === 'paralelas') {
			const u = unit(a[2] - a[0], a[3] - a[1]);
			const proj = (x: number, y: number) => (x - a[0]) * u[0] + (y - a[1]) * u[1];
			const sa = [0, proj(a[2], a[3])].sort((x, y) => x - y);
			const sb = [proj(b[0], b[1]), proj(b[2], b[3])].sort((x, y) => x - y);
			const lo = Math.max(sa[0], sb[0]);
			const hi = Math.min(sa[1], sb[1]);
			const n: Pt = [-u[1], u[0]];
			const dist = (b[0] - a[0]) * n[0] + (b[1] - a[1]) * n[1];
			const ties = [lo + (hi - lo) * 0.2, lo + (hi - lo) * 0.8].map((s) => {
				const p: Pt = [a[0] + u[0] * s, a[1] + u[1] * s];
				return `M${p[0]} ${p[1]} L${p[0] + n[0] * dist} ${p[1] + n[1] * dist}`;
			});
			return { dashed: ties.join(' '), solid: '' };
		}
		const p = meetPoint(a, b)!;
		if (rel === 'perpendiculares') return { dashed: '', solid: corner(p, away(p, a), away(p, b)) };
		if (segmentsMeet(a, b)) return { dashed: '', solid: '' };
		const near = (s: Seg) => (Math.hypot(s[0] - p[0], s[1] - p[1]) < Math.hypot(s[2] - p[0], s[3] - p[1]) ? [s[0], s[1]] : [s[2], s[3]]);
		return { dashed: [a, b].map((s) => `M${near(s).join(' ')} L${p[0]} ${p[1]}`).join(' '), solid: '' };
	});

	const pts = $derived(shape ? sidesOf(shape) : []);
	const sideSeg = (i: number): Seg => [...pts[i % 4], ...pts[(i + 1) % 4]] as Seg;
	const shapePaths = $derived(shape ? sketchPolygon(pts, { seed, stroke: INK, strokeWidth: 2.5, fill: '#e8eef8', fillStyle: 'solid', roughness: 0.8 }) : []);
	const markedPaths = $derived(sides ? sides.flatMap((i, k) => sketchLine(...sideSeg(i), { seed: seed + 5 + k, stroke: MARK, strokeWidth: 7, roughness: 0.6 })) : []);
	/** Where a side's letter goes: just outside its middle. */
	const labelAt = (i: number): Pt => {
		const s = sideSeg(i);
		const m: Pt = [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2];
		const out = unit(m[0], m[1]);
		return [m[0] + out[0] * 20, m[1] + out[1] * 20 + 8];
	};
	const shapeClue = $derived.by(() => {
		if (!shape || !clue) return '';
		const back = (q: Seg): Seg => [q[2], q[3], q[0], q[1]];
		const parallel = [arrows(sideSeg(0), 1), arrows(back(sideSeg(2)), 1), arrows(sideSeg(1), 2), arrows(back(sideSeg(3)), 2)];
		if (shape.kind === 'rombo') return parallel.join(' ');
		const corners = pts.map((p, i) => corner(p, unit(pts[(i + 1) % 4][0] - p[0], pts[(i + 1) % 4][1] - p[1]), unit(pts[(i + 3) % 4][0] - p[0], pts[(i + 3) % 4][1] - p[1]), 14));
		return [...parallel, ...corners].join(' ');
	});

	const linePaths: SketchPath[] = $derived(line ? sketchPath(linePath(line), { seed, stroke: INK, strokeWidth: 4, roughness: 0.6 }) : []);
</script>

<svg viewBox="-110 -110 220 220" style:width={size} role="img" aria-label="líneas">
	{#if grid}
		<g class="grid">
			{#each gridLines as g (g)}
				<line x1={g} y1="-100" x2={g} y2="100" />
				<line x1="-100" y1={g} x2="100" y2={g} />
			{/each}
		</g>
	{/if}
	{#if line}<Sketch paths={linePaths} />{/if}
	{#if pair}
		<Sketch paths={pairPaths} />
		{#if pairClue?.dashed}<path class="clue" d={pairClue.dashed} stroke-dasharray="6 5" />{/if}
		{#if pairClue?.solid}<path class="clue" d={pairClue.solid} />{/if}
	{/if}
	{#if shape}
		<Sketch paths={shapePaths} />
		<Sketch paths={markedPaths} />
		{#if shapeClue}<path class="clue" d={shapeClue} />{/if}
		{#if sides}
			{#each sides as i, k (k)}
				{@const [x, y] = labelAt(i)}
				<text {x} {y} text-anchor="middle">{k === 0 ? 'a' : 'b'}</text>
			{/each}
		{/if}
	{/if}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	.grid line {
		stroke: #9cc3e6;
		stroke-width: 1;
	}
	.clue {
		fill: none;
		stroke: #d0402b;
		stroke-width: 3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	text {
		font-family: var(--digits);
		font-size: 24px;
		font-weight: 700;
		fill: var(--ink);
	}
</style>
