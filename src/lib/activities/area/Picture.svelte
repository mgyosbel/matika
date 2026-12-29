<script lang="ts">
	import { boundsOf, classifyCells, halfTrianglePts, lengthText, rect, trianglePts, type AreaUnit, type Pt } from '$lib/math/area';
	import { sketchLine, sketchPolygon } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js picture for G11 (Área).
	 * Uses hatching patterns, crisp borders and labels (never colour alone) so area vs perimeter
	 * and full vs half squares remain clear to colour-blind learners.
	 */
	let {
		mode,
		pts = [],
		base = 4,
		height = 3,
		side = 3,
		style = 'right',
		unit,
		showGrid = false,
		seed = 1,
		size = 'clamp(10rem, 44cqi, 22rem)',
		tall = '62cqb',
		ariaLabel = 'figura'
	}: {
		mode: 'area' | 'perimeter' | 'rect' | 'square' | 'triangle';
		pts?: Pt[];
		base?: number;
		height?: number;
		side?: number;
		style?: 'right' | 'iso';
		unit: AreaUnit;
		showGrid?: boolean;
		seed?: number;
		size?: string;
		tall?: string;
		ariaLabel?: string;
	} = $props();

	const INK = 'var(--ink)';
	const PERIM_COLOR = '#d0402b';
	const HEIGHT_COLOR = '#b8421b';
	const uid = $props.id();

	const isShapePts = $derived(mode === 'area' || mode === 'perimeter');
	const shapePts = $derived.by((): Pt[] => {
		if (isShapePts) return pts.length ? pts : rect(4, 3);
		if (mode === 'square') return rect(side, side);
		if (mode === 'triangle') return trianglePts(base, height, style);
		return rect(base, height);
	});

	/** Logical width/height in grid units (capped for large X7 rectangles so labels stay readable). */
	const rawBounds = $derived(boundsOf(shapePts));
	const drawSize = $derived.by(() => {
		if (mode === 'rect' && !showGrid) {
			const max = Math.max(base, height);
			const scale = max > 10 ? 7 / max : 1;
			return { w: Math.max(2.6, base * scale), h: Math.max(2, height * scale) };
		}
		if (mode === 'square' && !showGrid) {
			const drawSide = side > 7 ? 5 : side;
			return { w: drawSide, h: drawSide };
		}
		if (mode === 'triangle') {
			const max = Math.max(base, height);
			const scale = max > 9 ? 7 / max : 1;
			return { w: Math.max(3, base * scale), h: Math.max(2.4, height * scale) };
		}
		return { w: rawBounds.w, h: rawBounds.h };
	});

	const W = $derived(drawSize.w);
	const H = $derived(drawSize.h);
	const C = $derived(Math.min(220 / W, 145 / H, 38));
	const PAD_T = $derived(mode === 'area' || mode === 'perimeter' ? 18 : 22);
	const PAD_B = $derived(mode === 'area' || mode === 'perimeter' ? 18 : 34);
	const PAD_L = $derived(mode === 'area' || mode === 'perimeter' ? 18 : 66);
	const PAD_R = $derived(mode === 'area' || mode === 'perimeter' ? 18 : 26);
	const vw = $derived(W * C + PAD_L + PAD_R);
	const vh = $derived(H * C + PAD_T + PAD_B);

	const scalePt = (p: Pt): Pt => [(p[0] / rawBounds.w) * W * C, (p[1] / rawBounds.h) * H * C];

	const cells = $derived(mode === 'area' ? classifyCells(shapePts) : { full: [], half: [] });
	const outlinePts = $derived(shapePts.map(scalePt));

	const outlinePaths = $derived(
		sketchPolygon(outlinePts, {
			seed,
			stroke: mode === 'perimeter' ? PERIM_COLOR : INK,
			strokeWidth: mode === 'perimeter' ? 5 : 3,
			roughness: 0.65
		})
	);

	/** Unit midpoint dots along axis-aligned perimeter edges for contrast panels. */
	const perimDots = $derived.by(() => {
		if (mode !== 'perimeter') return [];
		const n = shapePts.length;
		return shapePts.flatMap((a, i) => {
			const b = shapePts[(i + 1) % n];
			const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
			const steps = Math.round(len);
			if (Math.abs(len - steps) > 0.01) return [];
			return Array.from({ length: steps }, (_, j) => scalePt([a[0] + ((b[0] - a[0]) * (j + 0.5)) / steps, a[1] + ((b[1] - a[1]) * (j + 0.5)) / steps]));
		});
	});

	/** Height line inside an isosceles triangle (dashed vertical from apex to base). */
	const heightX = $derived(mode === 'triangle' && style === 'iso' ? (W * C) / 2 : 0);
	const heightPaths = $derived(
		mode === 'triangle' && style === 'iso'
			? sketchLine(heightX, 0, heightX, H * C, { seed: seed + 19, stroke: HEIGHT_COLOR, strokeWidth: 2.5, roughness: 0.35 })
			: []
	);

	/** Equal-side dashes for a square. */
	const sqDashes = $derived.by(() => {
		if (mode !== 'square') return [];
		const w = W * C;
		const h = H * C;
		return [
			[w / 2, -6, w / 2, 6],
			[w - 6, h / 2, w + 6, h / 2],
			[w / 2, h - 6, w / 2, h + 6],
			[-6, h / 2, 6, h / 2]
		];
	});

	const gridCols = $derived(mode === 'rect' ? (showGrid ? base : 0) : mode === 'square' ? (showGrid ? side : 0) : isShapePts ? rawBounds.w : 0);
	const gridRows = $derived(mode === 'rect' ? (showGrid ? height : 0) : mode === 'square' ? (showGrid ? side : 0) : isShapePts ? rawBounds.h : 0);
	const triPtsStr = (ps: [Pt, Pt, Pt]) => ps.map((p) => scalePt(p).join(',')).join(' ');
	const halfCentroid = (ps: [Pt, Pt, Pt]): Pt => {
		const sp = ps.map(scalePt);
		return [(sp[0][0] + sp[1][0] + sp[2][0]) / 3, (sp[0][1] + sp[1][1] + sp[2][1]) / 3];
	};
	const halfCells = $derived(
		cells.half.map((hc) => {
			const tps = halfTrianglePts(hc);
			return { key: `${hc.x},${hc.y},${hc.corner}`, points: triPtsStr(tps), mid: halfCentroid(tps) };
		})
	);
</script>

<svg viewBox="{-PAD_L} {-PAD_T} {vw} {vh}" style:width="min({size}, ({tall}) * {vw / vh})" role="img" aria-label={ariaLabel}>
	<defs>
		<pattern id="full-{uid}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
			<rect width="9" height="9" fill="#cfe2fa" />
			<line x1="0" y1="0" x2="0" y2="9" stroke="#6f9cd6" stroke-width="2" />
		</pattern>
		<pattern id="half-{uid}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
			<rect width="8" height="8" fill="#ffe3a8" />
			<line x1="0" y1="0" x2="0" y2="8" stroke="#c77a14" stroke-width="2" />
		</pattern>
	</defs>

	{#if isShapePts}
		<!-- Background squared paper extending 1/2 unit around shape -->
		{#each Array.from({ length: gridCols + 1 }, (_, i) => i) as x (x)}
			<line x1={(x / rawBounds.w) * W * C} y1={-0.35 * C} x2={(x / rawBounds.w) * W * C} y2={(H + 0.35) * C} class="paper" />
		{/each}
		{#each Array.from({ length: gridRows + 1 }, (_, i) => i) as y (y)}
			<line x1={-0.35 * C} y1={(y / rawBounds.h) * H * C} x2={(W + 0.35) * C} y2={(y / rawBounds.h) * H * C} class="paper" />
		{/each}
	{/if}

	{#if mode === 'area'}
		{#each cells.full as c (c.join(','))}
			<rect
				x={(c[0] / rawBounds.w) * W * C + 1}
				y={(c[1] / rawBounds.h) * H * C + 1}
				width={C - 2}
				height={C - 2}
				fill="url(#full-{uid})"
				stroke="#7ca6da"
				stroke-width="1"
			/>
		{/each}
		{#each halfCells as hc (hc.key)}
			<polygon points={hc.points} fill="url(#half-{uid})" stroke="#b87214" stroke-width="1.2" />
			{#if C >= 24}
				<text x={hc.mid[0]} y={hc.mid[1] + 1} class="half-label" text-anchor="middle" dominant-baseline="middle">½</text>
			{/if}
		{/each}
	{:else if mode === 'perimeter'}
		<polygon points={outlinePts.map((p) => p.join(',')).join(' ')} fill="#ffffff" />
	{:else if mode === 'rect' || mode === 'square'}
		<polygon points={outlinePts.map((p) => p.join(',')).join(' ')} fill="url(#full-{uid})" />
		{#if showGrid && gridCols > 0 && gridRows > 0}
			{#each Array.from({ length: gridCols - 1 }, (_, i) => i + 1) as x (x)}
				<line x1={(x / gridCols) * W * C} y1="0" x2={(x / gridCols) * W * C} y2={H * C} class="inner-grid" />
			{/each}
			{#each Array.from({ length: gridRows - 1 }, (_, i) => i + 1) as y (y)}
				<line x1="0" y1={(y / gridRows) * H * C} x2={W * C} y2={(y / gridRows) * H * C} class="inner-grid" />
			{/each}
		{/if}
	{:else if mode === 'triangle'}
		<!-- Enclosing dashed rectangle -->
		<rect x="0" y="0" width={W * C} height={H * C} class="enclose" />
		<!-- Triangle filled with hatched surface -->
		<polygon points={outlinePts.map((p) => p.join(',')).join(' ')} fill="url(#full-{uid})" />
		{#if style === 'iso'}
			<g stroke-dasharray="6 5">
				<Sketch paths={heightPaths} />
			</g>
		{/if}
		<!-- Right-angle mark where height meets base -->
		<path d="M {heightX} {H * C - 11} L {heightX + 11} {H * C - 11} L {heightX + 11} {H * C}" fill="none" stroke={HEIGHT_COLOR} stroke-width="2" />
	{/if}

	<Sketch paths={outlinePaths} />

	{#each perimDots as d, i (i)}
		<circle cx={d[0]} cy={d[1]} r="4" fill={PERIM_COLOR} />
	{/each}

	{#each sqDashes as d, i (i)}
		<line x1={d[0]} y1={d[1]} x2={d[2]} y2={d[3]} stroke={HEIGHT_COLOR} stroke-width="2.5" />
	{/each}

	{#if mode === 'rect'}
		<text x={(W * C) / 2} y={H * C + 20} class="dim" text-anchor="middle" dominant-baseline="middle">{lengthText(base, unit)}</text>
		<text x={-10} y={(H * C) / 2} class="dim" text-anchor="end" dominant-baseline="middle">{lengthText(height, unit)}</text>
	{:else if mode === 'square'}
		<text x={(W * C) / 2} y={H * C + 20} class="dim" text-anchor="middle" dominant-baseline="middle">{lengthText(side, unit)}</text>
	{:else if mode === 'triangle'}
		<text x={(W * C) / 2} y={H * C + 20} class="dim" text-anchor="middle" dominant-baseline="middle">{lengthText(base, unit)}</text>
		{#if style === 'iso'}
			<text x={heightX - 8} y={H * C * 0.62} class="dim dim-h" text-anchor="end" dominant-baseline="middle">{lengthText(height, unit)}</text>
		{:else}
			<text x={-10} y={(H * C) / 2} class="dim dim-h" text-anchor="end" dominant-baseline="middle">{lengthText(height, unit)}</text>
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
	.paper {
		stroke: #9ab3d4;
		stroke-width: 1;
	}
	.inner-grid {
		stroke: #567eb0;
		stroke-width: 1.25;
	}
	.enclose {
		fill: #f7fafd;
		stroke: #546e8a;
		stroke-width: 2;
		stroke-dasharray: 7 5;
	}
	text {
		fill: var(--ink);
		font-family: inherit;
		paint-order: stroke;
		stroke: var(--paper, #fff);
		stroke-width: 4px;
	}
	.dim {
		font-size: 18px;
		font-weight: 700;
	}
	.dim-h {
		fill: #b8421b;
	}
	.half-label {
		font-size: 11px;
		font-weight: 700;
		fill: #693e04;
		stroke-width: 3px;
	}
</style>
