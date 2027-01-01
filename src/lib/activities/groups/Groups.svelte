<script lang="ts">
	import { countText, ITEMS } from '$lib/math/groups';
	import { sketchCircle, sketchEllipse, sketchLine, sketchPath, sketchRect, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS } from '$lib/widgets/icons';
	import type { GroupsPicture } from './activity';

	/**
	 * Hand-drawn equal (or unequal) groups: items in plates, boxes or loops, or an array of rows.
	 * Every item is drawn, so the picture can be counted; nothing relies on colour.
	 */
	let { picture }: { picture: GroupsPicture } = $props();

	const CELL = 40;
	const PAD = 14;
	const GAP = 24;

	const item = $derived(ITEMS[picture.item]);

	/** One item drawing, shared by every copy, scaled into a CELL. */
	const itemPaths = $derived.by((): SketchPath[] => {
		const icon = 'icon' in item ? item.icon : undefined;
		if (!icon) return sketchCircle(50, 50, 70, { seed: 4, stroke: 'var(--ink)', strokeWidth: 5 });
		return ICONS[icon].flatMap((part, i) =>
			sketchPath(part.d, {
				seed: 7 + i,
				stroke: 'var(--ink)',
				strokeWidth: 4,
				fill: part.fill,
				fillStyle: part.solid ? 'solid' : 'hachure',
				hachureGap: 8,
				fillWeight: 2
			})
		);
	});

	type Placed = { x: number; y: number };
	type Layout = { w: number; h: number; items: Placed[]; holders: SketchPath[][] };

	const opts = (seed: number) => ({ seed, stroke: 'var(--ink)', strokeWidth: 2.5 });

	const layout = $derived.by((): Layout => {
		if (picture.kind === 'array') {
			const { rows, cols } = picture;
			const items: Placed[] = [];
			const holders: SketchPath[][] = [];
			for (let r = 0; r < rows; r++) {
				for (let c = 0; c < cols; c++) items.push({ x: PAD + c * CELL, y: PAD + r * (CELL + 8) });
				const y = PAD + r * (CELL + 8) + CELL + 2;
				holders.push(sketchLine(PAD - 6, y, PAD + cols * CELL + 6, y, opts(20 + r)));
			}
			return { w: cols * CELL + 2 * PAD, h: rows * (CELL + 8) + 2 * PAD, items, holders };
		}
		const sizes = picture.sizes;
		const big = Math.max(...sizes);
		const cols = big <= 3 ? big : Math.ceil(big / 2);
		const rows = big <= 3 ? 1 : 2;
		const gw = cols * CELL + 2 * PAD;
		const gh = rows * CELL + 2 * PAD;
		const perRow = sizes.length <= 3 ? sizes.length : Math.ceil(sizes.length / 2);
		const items: Placed[] = [];
		const holders: SketchPath[][] = [];
		sizes.forEach((n, g) => {
			const gx = (g % perRow) * (gw + GAP);
			const gy = Math.floor(g / perRow) * (gh + GAP);
			const shape = item.container.shape;
			if (shape === 'box') holders.push(sketchRect(gx + 4, gy + 4, gw - 8, gh - 8, { ...opts(30 + g), fill: '#f3e6cf', fillStyle: 'solid' }));
			else if (shape === 'plate')
				holders.push(sketchEllipse(gx + gw / 2, gy + gh / 2, gw + 8, gh + 4, { ...opts(30 + g), fill: '#e8eef6', fillStyle: 'solid' }));
			else holders.push(sketchEllipse(gx + gw / 2, gy + gh / 2, gw + 8, gh + 4, opts(30 + g)));
			const c = Math.min(n, cols);
			const r = Math.ceil(n / c);
			const ox = gx + (gw - c * CELL) / 2;
			const oy = gy + (gh - r * CELL) / 2;
			for (let i = 0; i < n; i++) items.push({ x: ox + (i % c) * CELL, y: oy + Math.floor(i / c) * CELL });
		});
		const lines = Math.ceil(sizes.length / perRow);
		return { w: perRow * gw + (perRow - 1) * GAP, h: lines * gh + (lines - 1) * GAP, items, holders };
	});

	const label = $derived(
		picture.kind === 'array'
			? `${picture.rows} filas con ${countText(picture.cols, picture.item)} en cada una.`
			: `${picture.sizes.length} ${item.container.many}: ${picture.sizes.map((n) => countText(n, picture.item)).join(', ')}.`
	);
</script>

<svg class={['groups', { array: picture.kind === 'array' }]} viewBox="-6 -6 {layout.w + 12} {layout.h + 12}" role="img" aria-label={label}>
	{#each layout.holders as h, i (i)}<Sketch paths={h} />{/each}
	{#each layout.items as p, i (i)}
		<g transform="translate({p.x + 3} {p.y + 3}) scale({(CELL - 6) / 100})"><Sketch paths={itemPaths} /></g>
	{/each}
</svg>

<style>
	.groups {
		width: 100%;
		max-width: 34rem;
		max-height: 40cqb;
	}
	.array {
		max-height: 55cqb;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.array {
			max-height: 40cqb;
		}
	}
</style>
