<script lang="ts">
	import { cellsOf, sides, type LengthUnit, type Pt } from '$lib/math/perimeter';
	import { sketchLine, sketchPolygon } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { MARK } from './activity';

	/**
	 * One hand-drawn shape, every unit `C` px wide. `labels` writes each side's length (from the
	 * vertices) beside it: `all`, `none`, `first` (one side, with dashes marking all four equal) or
	 * a side index to show as «?». `grid` draws squared paper behind; `edges` marks every unit edge
	 * of the outline with a dot; `cells` shades the squares inside; `ruler` lays a cm ruler along the
	 * top and left sides. `ticked` sides are drawn thick and red.
	 */
	let {
		pts,
		unit,
		labels = 'all',
		grid = false,
		edges = false,
		cells = false,
		ruler = false,
		ticked = [],
		seed = 1,
		size = 'clamp(10rem, 44cqi, 22rem)',
		tall = '62cqb'
	}: {
		pts: Pt[];
		unit: LengthUnit;
		labels?: 'all' | 'none' | 'first' | number;
		grid?: boolean;
		edges?: boolean;
		cells?: boolean;
		ruler?: boolean;
		ticked?: number[];
		seed?: number;
		/** The widest the picture may be. */
		size?: string;
		/** The tallest the picture may be. */
		tall?: string;
	} = $props();

	const INK = 'var(--ink)';

	const W = $derived(Math.max(...pts.map((p) => p[0])));
	const H = $derived(Math.max(...pts.map((p) => p[1])));
	const C = $derived(Math.min(200 / W, 130 / H, 34));
	const PAD = $derived(ruler ? 52 : 30);
	const PX = $derived(ruler ? 52 : 58);
	const vw = $derived(W * C + 2 * PX);
	const vh = $derived(H * C + 2 * PAD);
	const at = (p: Pt): Pt => [p[0] * C, p[1] * C];
	const n = $derived(pts.length);
	const ls = $derived(sides(pts));
	const seg = (i: number): [Pt, Pt] => [at(pts[i]), at(pts[(i + 1) % n])];

	const outline = $derived(sketchPolygon(pts.map(at), { seed, stroke: INK, strokeWidth: 3, roughness: 0.7, fill: cells || grid ? undefined : '#e8eef8', fillStyle: 'solid' }));
	const red = $derived(ticked.flatMap((i) => sketchLine(...seg(i)[0], ...seg(i)[1], { seed: seed + i, stroke: MARK, strokeWidth: 8, roughness: 0.4 })));
	const shaded = $derived(cells ? cellsOf(pts) : []);

	/** The unit points along the outline, for `edges`. */
	const dots = $derived.by(() => {
		if (!edges) return [];
		return pts.flatMap((a, i) => {
			const b = pts[(i + 1) % n];
			const k = ls[i];
			return Array.from({ length: k }, (_, j) => at([a[0] + ((b[0] - a[0]) * (j + 0.5)) / k, a[1] + ((b[1] - a[1]) * (j + 0.5)) / k]));
		});
	});

	const shown = (i: number) => labels === 'all' || typeof labels === 'number' || (labels === 'first' && i === 0);
	const text = (i: number) => (labels === i ? '?' : `${ls[i]}\u00a0${unit}`);

	/** Where each side's label goes: beside its middle, outside the shape (vertices run clockwise). */
	const placed = $derived.by(() => {
		const out = pts.map((_, i) => {
			const [a, b] = seg(i);
			const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
			const nx = (b[1] - a[1]) / l;
			const ny = -(b[0] - a[0]) / l;
			const off = nx === 0 ? 16 : 8;
			const w = 11 * text(i).length;
			const x = (a[0] + b[0]) / 2 + nx * off;
			return {
				x,
				y: (a[1] + b[1]) / 2 + ny * off,
				anchor: nx > 0 ? 'start' : nx < 0 ? 'end' : 'middle',
				/** Left edge and width of the text, roughly. */
				left: nx > 0 ? x : nx < 0 ? x - w : x - w / 2,
				w,
				ys: [Math.min(a[1], b[1]), Math.max(a[1], b[1])]
			};
		});
		// Two labels meeting at an inward corner: slide the side one along its side, away from the other.
		const H2 = 12;
		for (const v of out.filter((o) => o.anchor !== 'middle'))
			for (const h of out.filter((o) => o.anchor === 'middle')) {
				const xOver = v.left < h.left + h.w && h.left < v.left + v.w;
				if (!xOver || Math.abs(v.y - h.y) >= 2 * H2) continue;
				const down = v.y > h.y;
				const want = down ? h.y + 2 * H2 : h.y - 2 * H2;
				v.y = Math.min(Math.max(want, v.ys[0] + H2 / 2), v.ys[1] - H2 / 2);
			}
		return out;
	});

	/** Small dashes across each side of a square, to mark them equal. */
	const dashes = $derived(
		labels === 'first'
			? pts.map((_, i) => {
					const [a, b] = seg(i);
					const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
					const horiz = a[1] === b[1];
					return horiz ? [m[0], m[1] - 7, m[0], m[1] + 7] : [m[0] - 7, m[1], m[0] + 7, m[1]];
				})
			: []
	);
</script>

<svg
	viewBox="{-PX} {-PAD} {vw} {vh}"
	style:width="min({size}, ({tall}) * {vw / vh})"
	style:--mark={MARK}
	role="img"
	aria-label="figura"
>
	{#if grid}
		{#each Array.from({ length: W + 3 }, (_, i) => i - 1) as x (x)}
			<line x1={x * C} y1={-C} x2={x * C} y2={(H + 1) * C} class="paper" />
		{/each}
		{#each Array.from({ length: H + 3 }, (_, i) => i - 1) as y (y)}
			<line x1={-C} y1={y * C} x2={(W + 1) * C} y2={y * C} class="paper" />
		{/each}
	{/if}
	{#each shaded as c (c.join())}
		<rect x={c[0] * C + 3} y={c[1] * C + 3} width={C - 6} height={C - 6} fill="#7aa7e8" opacity="0.55" />
	{/each}
	<Sketch paths={outline} />
	<Sketch paths={red} />
	{#each dots as d, i (i)}
		<circle cx={d[0]} cy={d[1]} r="4" fill={MARK} />
	{/each}
	{#each dashes as d, i (i)}
		<line x1={d[0]} y1={d[1]} x2={d[2]} y2={d[3]} stroke={MARK} stroke-width="3" />
	{/each}
	{#if ruler}
		<rect x="0" y={-PAD + 4} width={W * C} height="26" class="ruler" />
		{#each Array.from({ length: W + 1 }, (_, i) => i) as i (i)}
			<line x1={i * C} y1={-PAD + 22} x2={i * C} y2={-PAD + 30} stroke={INK} stroke-width="1.5" />
			<text x={i * C} y={-PAD + 16} class="tick" text-anchor="middle">{i}</text>
		{/each}
		<rect x={-PX + 4} y="0" width="26" height={H * C} class="ruler" />
		{#each Array.from({ length: H + 1 }, (_, i) => i) as i (i)}
			<line x1={-PX + 22} y1={i * C} x2={-PX + 30} y2={i * C} stroke={INK} stroke-width="1.5" />
			<text x={-PX + 15} y={i * C} class="tick" text-anchor="middle" dominant-baseline="middle">{i}</text>
		{/each}
	{/if}
	{#each placed as l, i (i)}
		{#if shown(i)}
			<text x={l.x} y={l.y} class={['cm', { ask: labels === i }]} text-anchor={l.anchor} dominant-baseline="middle">{text(i)}</text>
		{/if}
	{/each}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	.paper {
		stroke: #9db7d8;
		stroke-width: 1;
	}
	.ruler {
		fill: #fff3c4;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	text {
		fill: var(--ink);
		font-family: inherit;
		paint-order: stroke;
		stroke: var(--paper, #fff);
		stroke-width: 4px;
	}
	.cm {
		font-size: 19px;
		font-weight: 700;
	}
	.ask {
		fill: var(--mark);
		font-size: 22px;
	}
	.tick {
		font-size: 14px;
	}
</style>
