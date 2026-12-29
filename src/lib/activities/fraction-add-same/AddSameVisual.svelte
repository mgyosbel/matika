<script lang="ts">
	import type { AddSameOp, AddSameVisual } from '$lib/math/fraction-add-same';
	import { fractionWords } from '$lib/math/fractions';
	import { sketchLine, sketchPath, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Single hand-drawn Rough.js bar or circle showing same-denominator addition or subtraction.
	 * Colour-blind safe:
	 * - Addition: first addend uses diagonal hachure (-41°), second addend uses opposite cross-hatch (41°).
	 * - Subtraction: starting amount uses diagonal hachure, removed parts have crisp crossed-out X lines.
	 */
	let {
		op,
		a,
		b,
		den,
		visual = 'bar',
		seed = 1,
		maxWidth = '20rem',
		label
	}: {
		op: AddSameOp;
		a: number;
		b: number;
		den: number;
		visual?: AddSameVisual;
		seed?: number;
		maxWidth?: string;
		label?: string;
	} = $props();

	const INK = 'var(--ink)';
	const COLOR_A = '#4a86e8';
	const COLOR_B = '#e69138';

	const spoken = $derived(
		label ??
			(op === 'add'
				? `Representación visual de ${fractionWords(a, den)} más ${fractionWords(b, den)}`
				: `Representación visual de ${fractionWords(a, den)} menos ${fractionWords(b, den)}`)
	);

	function buildBar() {
		const x = 8;
		const y = 8;
		const w = 244;
		const h = 44;
		const partW = w / den;

		const bg = sketchRect(x, y, w, h, {
			seed,
			stroke: 'none',
			fill: '#fffdf7',
			fillStyle: 'solid',
			roughness: 0.45
		});

		const firstCount = op === 'add' ? a : Math.max(0, a - b);
		const secondStart = firstCount;
		const secondCount = b;

		const shadeA = Array.from({ length: firstCount }, (_, i) =>
			sketchRect(x + i * partW, y, partW, h, {
				seed: seed + 10 + i,
				stroke: INK,
				strokeWidth: 2,
				fill: COLOR_A,
				fillStyle: 'hachure',
				hachureAngle: -41,
				hachureGap: den >= 8 ? 5 : 6.5,
				fillWeight: den >= 8 ? 1.8 : 2.3,
				roughness: 0.4
			})
		).flat();

		const shadeB = Array.from({ length: secondCount }, (_, i) => {
			const idx = secondStart + i;
			const px = x + idx * partW;
			if (op === 'add') {
				return sketchRect(px, y, partW, h, {
					seed: seed + 40 + i,
					stroke: INK,
					strokeWidth: 2,
					fill: COLOR_B,
					fillStyle: 'cross-hatch',
					hachureAngle: 41,
					hachureGap: den >= 8 ? 5 : 6.5,
					fillWeight: den >= 8 ? 1.7 : 2.1,
					roughness: 0.4
				});
			}
			const base = sketchRect(px, y, partW, h, {
				seed: seed + 40 + i,
				stroke: INK,
				strokeWidth: 2,
				fill: '#f1ede4',
				fillStyle: 'hachure',
				hachureAngle: -41,
				hachureGap: den >= 8 ? 5 : 6.5,
				fillWeight: 1.5,
				roughness: 0.4
			});
			const x1 = sketchLine(px + 3, y + 3, px + partW - 3, y + h - 3, {
				seed: seed + 70 + i,
				stroke: '#a61c1c',
				strokeWidth: 2.8,
				roughness: 0.4
			});
			const x2 = sketchLine(px + partW - 3, y + 3, px + 3, y + h - 3, {
				seed: seed + 90 + i,
				stroke: '#a61c1c',
				strokeWidth: 2.8,
				roughness: 0.4
			});
			return [...base, ...x1, ...x2];
		}).flat();

		const cuts = Array.from({ length: den - 1 }, (_, i) => {
			const cx = x + (i + 1) * partW;
			return sketchLine(cx, y, cx, y + h, {
				seed: seed + 120 + i,
				stroke: INK,
				strokeWidth: 2.2,
				roughness: 0.4
			});
		}).flat();

		const outline = sketchRect(x, y, w, h, {
			seed,
			stroke: INK,
			strokeWidth: 3.1,
			roughness: 0.5
		});

		return { bg, shadeA, shadeB, cuts, outline };
	}

	function buildCircle() {
		const cx = 72;
		const cy = 72;
		const r = 60;
		const rad = (deg: number) => (deg * Math.PI) / 180;
		const pt = (deg: number): [number, number] => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

		const outlinePath = `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
		const bg = sketchPath(outlinePath, {
			seed,
			stroke: 'none',
			fill: '#fffdf7',
			fillStyle: 'solid',
			roughness: 0.45
		});

		const firstCount = op === 'add' ? a : Math.max(0, a - b);
		const secondStart = firstCount;
		const step = 360 / den;

		const slicePath = (idx: number) => {
			const a1 = -90 + idx * step;
			const a2 = a1 + step;
			const [x1, y1] = pt(a1);
			const [x2, y2] = pt(a2);
			const large = step > 180 ? 1 : 0;
			return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
		};

		const shadeA = Array.from({ length: firstCount }, (_, i) =>
			sketchPath(slicePath(i), {
				seed: seed + 10 + i,
				stroke: INK,
				strokeWidth: 1.8,
				fill: COLOR_A,
				fillStyle: 'hachure',
				hachureAngle: -41,
				hachureGap: den >= 8 ? 5 : 6.5,
				fillWeight: den >= 8 ? 1.7 : 2.1,
				roughness: 0.35
			})
		).flat();

		const shadeB = Array.from({ length: b }, (_, i) => {
			const idx = secondStart + i;
			if (op === 'add') {
				return sketchPath(slicePath(idx), {
					seed: seed + 40 + i,
					stroke: INK,
					strokeWidth: 1.8,
					fill: COLOR_B,
					fillStyle: 'cross-hatch',
					hachureAngle: 41,
					hachureGap: den >= 8 ? 5 : 6.5,
					fillWeight: den >= 8 ? 1.6 : 2,
					roughness: 0.35
				});
			}
			const base = sketchPath(slicePath(idx), {
				seed: seed + 40 + i,
				stroke: INK,
				strokeWidth: 1.8,
				fill: '#f1ede4',
				fillStyle: 'hachure',
				hachureAngle: -41,
				hachureGap: den >= 8 ? 5 : 6.5,
				fillWeight: 1.4,
				roughness: 0.35
			});
			const mid = -90 + (idx + 0.5) * step;
			const [mx, my] = [cx + r * 0.58 * Math.cos(rad(mid)), cy + r * 0.58 * Math.sin(rad(mid))];
			const d = Math.max(5, Math.min(11, 44 / den));
			const x1 = sketchLine(mx - d, my - d, mx + d, my + d, {
				seed: seed + 70 + i,
				stroke: '#a61c1c',
				strokeWidth: 2.6,
				roughness: 0.35
			});
			const x2 = sketchLine(mx + d, my - d, mx - d, my + d, {
				seed: seed + 90 + i,
				stroke: '#a61c1c',
				strokeWidth: 2.6,
				roughness: 0.35
			});
			return [...base, ...x1, ...x2];
		}).flat();

		const cuts = Array.from({ length: den }, (_, i) => {
			const [x1, y1] = pt(-90 + i * step);
			return sketchLine(cx, cy, x1, y1, {
				seed: seed + 120 + i,
				stroke: INK,
				strokeWidth: 2,
				roughness: 0.35
			});
		}).flat();

		const outline = sketchPath(outlinePath, {
			seed,
			stroke: INK,
			strokeWidth: 3.1,
			roughness: 0.45
		});

		return { bg, shadeA, shadeB, cuts, outline };
	}

	const bar = $derived(visual === 'bar' ? buildBar() : null);
	const circle = $derived(visual === 'circle' ? buildCircle() : null);
</script>

<div class={['vis-wrap', { circle: visual === 'circle' }]} style:max-width={maxWidth} role="img" aria-label={spoken}>
	{#if bar}
		<svg viewBox="0 0 260 60" aria-hidden="true">
			<Sketch paths={bar.bg} />
			<Sketch paths={bar.shadeA} />
			<Sketch paths={bar.shadeB} />
			<Sketch paths={bar.cuts} />
			<Sketch paths={bar.outline} />
		</svg>
	{:else if circle}
		<svg viewBox="0 0 144 144" aria-hidden="true">
			<Sketch paths={circle.bg} />
			<Sketch paths={circle.shadeA} />
			<Sketch paths={circle.shadeB} />
			<Sketch paths={circle.cuts} />
			<Sketch paths={circle.outline} />
		</svg>
	{/if}
</div>

<style>
	.vis-wrap {
		width: 100%;
		margin-inline: auto;
	}
	.vis-wrap.circle {
		max-width: min(10rem, 42cqb) !important;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
