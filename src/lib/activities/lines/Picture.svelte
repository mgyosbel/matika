<script lang="ts">
	import { linePath, pairClue, shapeCorners, sidesOf, type LineDraw, type Pair, type Pt, type Seg, type SideShape } from '$lib/math/lines';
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
		draw,
		sides,
		grid = false,
		clue = false,
		seed = 1,
		size = 'min(clamp(10rem, 44cqi, 20rem), 70cqb)'
	}: {
		line?: LineDraw;
		pair?: Pair;
		shape?: SideShape;
		/** A line and a dot to copy on squared paper. */
		draw?: { line: Seg; dot: Pt };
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
	const poly = (q: Pt[]) => `M${q.map((c) => c.join(' ')).join(' L')}`;
	const segs = (q: Seg[]) => q.map((x) => `M${x[0]} ${x[1]} L${x[2]} ${x[3]}`).join(' ');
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
	const pairMarks = $derived.by(() => {
		if (!pair || !clue) return null;
		const c = pairClue(pair);
		return { dashed: segs([...c.ties, ...c.extensions]), solid: c.corner ? poly(c.corner) : '' };
	});

	const pts = $derived(shape ? sidesOf(shape) : []);
	const sideSeg = (i: number): Seg => [...pts[i % 4], ...pts[(i + 1) % 4]] as Seg;
	const shapePaths = $derived(shape ? sketchPolygon(pts, { seed, stroke: INK, strokeWidth: 2.5, fill: '#e8eef8', fillStyle: 'solid', roughness: 0.8 }) : []);
	const markedPaths = $derived(
		sides ? sides.flatMap((i, k) => sketchLine(...sideSeg(i), { seed: seed + 5 + k, stroke: MARK, strokeWidth: 7, roughness: 0.6 })) : []
	);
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
		return [...parallel, ...shapeCorners(shape).map(poly)].join(' ');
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
	{#if draw}
		<Sketch paths={sketchLine(...draw.line, opts)} />
		<circle cx={draw.dot[0]} cy={draw.dot[1]} r="6" fill="var(--ink)" />
	{/if}
	{#if pair}
		<Sketch paths={pairPaths} />
		{#if pairMarks?.dashed}<path class="clue" d={pairMarks.dashed} stroke-dasharray="6 5" />{/if}
		{#if pairMarks?.solid}<path class="clue" d={pairMarks.solid} />{/if}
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
