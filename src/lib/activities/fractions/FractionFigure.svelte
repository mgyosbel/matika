<script lang="ts">
	import { splitFractionShape, type FractionShape } from '$lib/math/fractions';
	import { sketchLine, sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A hand-drawn Rough.js circle, rectangle or fraction bar divided into 2–10 equal or clearly unequal parts.
	 * Colour-blind safe: shaded pieces use diagonal hachure hatching AND thicker ink borders.
	 */
	let {
		shape,
		num,
		den,
		equal = true,
		variant = 0,
		seed = 1,
		size = 'min(clamp(8rem, 36cqi, 15rem), 50cqb)',
		numberPieces = false,
		label = 'figura dividida en partes'
	}: {
		shape: FractionShape;
		num: number;
		den: number;
		equal?: boolean;
		variant?: number;
		seed?: number;
		size?: string;
		numberPieces?: boolean;
		label?: string;
	} = $props();

	const INK = 'var(--ink)';
	const SHADE = '#4a86e8';

	const split = $derived(splitFractionShape(shape, den, equal, variant));
	const bgPaths = $derived(
		sketchPath(split.outline, {
			seed,
			stroke: 'none',
			fill: '#fffdf7',
			fillStyle: 'solid',
			roughness: 0.7
		})
	);
	const shadePaths = $derived(
		split.pieces.slice(0, Math.min(num, den)).flatMap((piece, i) =>
			sketchPath(piece.d, {
				seed: seed + 11 + i,
				stroke: INK,
				strokeWidth: 4,
				fill: SHADE,
				fillStyle: 'hachure',
				hachureGap: den >= 8 ? 5 : 6.5,
				hachureAngle: -41,
				fillWeight: den >= 8 ? 2.1 : 2.5,
				roughness: 0.65
			})
		)
	);
	const cutPaths = $derived(
		split.cuts.flatMap(([x1, y1, x2, y2], i) => sketchLine(x1, y1, x2, y2, { seed: seed + 40 + i, stroke: INK, strokeWidth: 2.6, roughness: 0.65 }))
	);
	const outlinePaths = $derived(sketchPath(split.outline, { seed, stroke: INK, strokeWidth: 3.4, roughness: 0.75 }));
	const viewBox = $derived(shape === 'bar' ? '0 54 200 92' : shape === 'rectangle' ? '0 26 200 148' : '0 0 200 200');
</script>

<svg {viewBox} style:width={size} role="img" aria-label={label}>
	<Sketch paths={bgPaths} />
	<Sketch paths={shadePaths} />
	<Sketch paths={cutPaths} />
	<Sketch paths={outlinePaths} />
	{#if numberPieces}
		{#each split.pieces as piece, i (i)}
			<text x={piece.cx} y={piece.cy} text-anchor="middle" dominant-baseline="central" class="num" class:small={den >= 7}>{i + 1}</text>
		{/each}
	{/if}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.num {
		font-family: var(--digits);
		font-size: 22px;
		font-weight: 700;
		fill: var(--ink);
		paint-order: stroke;
		stroke: #fffdf7;
		stroke-width: 6px;
		stroke-linejoin: round;
	}
	.num.small {
		font-size: 16px;
		stroke-width: 5px;
	}
</style>
