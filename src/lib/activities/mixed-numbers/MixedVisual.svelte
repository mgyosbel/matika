<script lang="ts">
	import type { MixedVisual } from '$lib/math/mixed-numbers';
	import { fractionWords } from '$lib/math/fractions';
	import { mixedWords, toImproper } from '$lib/math/mixed-numbers';
	import { sketchLine, sketchPath, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js visual for mixed numbers / improper fractions:
	 * - `bar`: row of full bars + 1 partially shaded bar divided into `den` parts
	 * - `circle`: row of full circles + 1 partially shaded circle divided into `den` sectors
	 * - `line`: number line from 0 to `whole + 1` with `den` ticks per unit and a marker at `whole + num/den`
	 */
	let {
		whole,
		num,
		den,
		visual = 'bar',
		seed = 1,
		maxWidth = '24rem',
		label
	}: {
		whole: number;
		num: number;
		den: number;
		visual?: MixedVisual;
		seed?: number;
		maxWidth?: string;
		label?: string;
	} = $props();

	const INK = 'var(--ink)';
	const COLOR_FULL = '#4a86e8';
	const COLOR_PART = '#e69138';

	const imp = $derived(toImproper({ whole, num, den }));
	const totalUnits = $derived(whole + 1);
	const spoken = $derived(label ?? `Representación visual de ${mixedWords(whole, num, den)}, equivalente a ${fractionWords(imp.num, imp.den)}`);

	function buildBars() {
		const count = totalUnits;
		const gap = 10;
		const pad = 6;
		const totalW = 300;
		const unitW = (totalW - pad * 2 - gap * (count - 1)) / count;
		const h = 42;
		const y = 8;

		const bg: ReturnType<typeof sketchRect> = [];
		const shade: ReturnType<typeof sketchRect> = [];
		const cuts: ReturnType<typeof sketchLine> = [];
		const outlines: ReturnType<typeof sketchRect> = [];

		for (let u = 0; u < count; u++) {
			const x = pad + u * (unitW + gap);
			const isFull = u < whole;
			const shaded = isFull ? den : num;
			const partW = unitW / den;

			bg.push(
				...sketchRect(x, y, unitW, h, {
					seed: seed + u * 20,
					stroke: 'none',
					fill: '#fffdf7',
					fillStyle: 'solid',
					roughness: 0.4
				})
			);

			for (let i = 0; i < shaded; i++) {
				shade.push(
					...sketchRect(x + i * partW, y, partW, h, {
						seed: seed + u * 20 + 2 + i,
						stroke: INK,
						strokeWidth: 1.5,
						fill: isFull ? COLOR_FULL : COLOR_PART,
						fillStyle: isFull ? 'hachure' : 'cross-hatch',
						hachureAngle: isFull ? -41 : 41,
						hachureGap: den >= 6 ? 4.5 : 6,
						fillWeight: den >= 6 ? 1.5 : 2,
						roughness: 0.35
					})
				);
			}

			for (let i = 1; i < den; i++) {
				const cx = x + i * partW;
				cuts.push(
					...sketchLine(cx, y, cx, y + h, {
						seed: seed + u * 20 + 12 + i,
						stroke: INK,
						strokeWidth: 1.8,
						roughness: 0.35
					})
				);
			}

			outlines.push(
				...sketchRect(x, y, unitW, h, {
					seed: seed + u * 20 + 1,
					stroke: INK,
					strokeWidth: 2.8,
					roughness: 0.45
				})
			);
		}

		return { bg, shade, cuts, outlines, viewBox: `0 0 ${totalW} 58` };
	}

	function buildCircles() {
		const count = totalUnits;
		const r = count <= 3 ? 34 : 26;
		const gap = count <= 3 ? 16 : 10;
		const unitSpan = r * 2 + gap;
		const totalW = count * unitSpan - gap + 16;
		const cy = r + 8;
		const totalH = cy * 2;
		const rad = (deg: number) => (deg * Math.PI) / 180;

		const bg: ReturnType<typeof sketchPath> = [];
		const shade: ReturnType<typeof sketchPath> = [];
		const cuts: ReturnType<typeof sketchLine> = [];
		const outlines: ReturnType<typeof sketchPath> = [];

		for (let u = 0; u < count; u++) {
			const cx = 8 + r + u * unitSpan;
			const isFull = u < whole;
			const shaded = isFull ? den : num;
			const step = 360 / den;
			const pt = (deg: number): [number, number] => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

			const outlinePath = `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
			bg.push(
				...sketchPath(outlinePath, {
					seed: seed + u * 30,
					stroke: 'none',
					fill: '#fffdf7',
					fillStyle: 'solid',
					roughness: 0.4
				})
			);

			for (let i = 0; i < shaded; i++) {
				const a1 = -90 + i * step;
				const a2 = a1 + step;
				const [x1, y1] = pt(a1);
				const [x2, y2] = pt(a2);
				const large = step > 180 ? 1 : 0;
				const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
				shade.push(
					...sketchPath(d, {
						seed: seed + u * 30 + 2 + i,
						stroke: INK,
						strokeWidth: 1.4,
						fill: isFull ? COLOR_FULL : COLOR_PART,
						fillStyle: isFull ? 'hachure' : 'cross-hatch',
						hachureAngle: isFull ? -41 : 41,
						hachureGap: den >= 6 ? 4.5 : 5.5,
						fillWeight: den >= 6 ? 1.4 : 1.9,
						roughness: 0.3
					})
				);
			}

			for (let i = 0; i < den; i++) {
				const [x1, y1] = pt(-90 + i * step);
				cuts.push(
					...sketchLine(cx, cy, x1, y1, {
						seed: seed + u * 30 + 15 + i,
						stroke: INK,
						strokeWidth: 1.6,
						roughness: 0.3
					})
				);
			}

			outlines.push(
				...sketchPath(outlinePath, {
					seed: seed + u * 30 + 1,
					stroke: INK,
					strokeWidth: 2.6,
					roughness: 0.4
				})
			);
		}

		return { bg, shade, cuts, outlines, viewBox: `0 0 ${totalW} ${totalH}` };
	}

	function buildLine() {
		const count = totalUnits;
		const left = 18;
		const right = 282;
		const y = 36;
		const span = right - left;
		const totalTicks = count * den;
		const stepX = span / totalTicks;

		const axis = sketchLine(left, y, right, y, {
			seed,
			stroke: INK,
			strokeWidth: 2.8,
			roughness: 0.45
		});

		const ticks: ReturnType<typeof sketchLine> = [];
		const labels: Array<{ x: number; text: string }> = [];

		for (let i = 0; i <= totalTicks; i++) {
			const tx = left + i * stepX;
			const isUnit = i % den === 0;
			ticks.push(
				...sketchLine(tx, y - (isUnit ? 10 : 5), tx, y + (isUnit ? 10 : 5), {
					seed: seed + 10 + i,
					stroke: INK,
					strokeWidth: isUnit ? 2.6 : 1.4,
					roughness: 0.3
				})
			);
			if (isUnit) {
				labels.push({ x: tx, text: String(i / den) });
			}
		}

		const markX = left + (whole * den + num) * stepX;
		const marker = sketchPath(`M ${markX - 7} ${y} a 7 7 0 1 0 14 0 a 7 7 0 1 0 -14 0 Z`, {
			seed: seed + 99,
			stroke: INK,
			strokeWidth: 2.4,
			fill: COLOR_PART,
			fillStyle: 'solid',
			roughness: 0.35
		});

		return { axis, ticks, labels, marker, viewBox: '0 0 300 72' };
	}

	const bars = $derived(visual === 'bar' ? buildBars() : null);
	const circles = $derived(visual === 'circle' ? buildCircles() : null);
	const line = $derived(visual === 'line' ? buildLine() : null);
</script>

<div class={['vis-wrap', { circle: visual === 'circle' }]} style:max-width={maxWidth} role="img" aria-label={spoken}>
	{#if bars}
		<svg viewBox={bars.viewBox} aria-hidden="true">
			<Sketch paths={bars.bg} />
			<Sketch paths={bars.shade} />
			<Sketch paths={bars.cuts} />
			<Sketch paths={bars.outlines} />
		</svg>
	{:else if circles}
		<svg viewBox={circles.viewBox} aria-hidden="true">
			<Sketch paths={circles.bg} />
			<Sketch paths={circles.shade} />
			<Sketch paths={circles.cuts} />
			<Sketch paths={circles.outlines} />
		</svg>
	{:else if line}
		<svg viewBox={line.viewBox} aria-hidden="true">
			<Sketch paths={line.axis} />
			<Sketch paths={line.ticks} />
			<Sketch paths={line.marker} />
			{#each line.labels as lbl}
				<text x={lbl.x} y="62" text-anchor="middle" class="tick-label">{lbl.text}</text>
			{/each}
		</svg>
	{/if}
</div>

<style>
	.vis-wrap {
		width: 100%;
		margin-inline: auto;
	}
	.vis-wrap.circle {
		max-width: min(22rem, 92cqi) !important;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.tick-label {
		font-family: var(--digits);
		font-size: 16px;
		font-weight: 700;
		fill: var(--ink);
	}
</style>
