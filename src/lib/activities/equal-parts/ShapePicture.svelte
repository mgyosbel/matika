<script lang="ts">
	import { splitShape, type ShapeSpec } from '$lib/math/equal-parts';
	import { sketchLine, sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A hand-drawn Rough.js shape partitioned into 2, 3 or 4 equal or clearly unequal parts.
	 * Colour-blind safe: the shaded piece uses diagonal hachure hatching AND a thicker border.
	 */
	let {
		spec,
		seed = 1,
		size = 'min(clamp(9rem, 40cqi, 16rem), 52cqb)',
		numberPieces = false,
		label = 'figura dividida en partes'
	}: {
		spec: ShapeSpec;
		seed?: number;
		size?: string;
		numberPieces?: boolean;
		label?: string;
	} = $props();

	const INK = 'var(--ink)';
	const SHADE = '#4a86e8';

	const split = $derived(splitShape(spec.shape, spec.parts, spec.equal, spec.variant));
	const shadedPiece = $derived(split.pieces[spec.shaded] ?? split.pieces[0]);
	const bgPaths = $derived(
		sketchPath(split.outline, {
			seed,
			stroke: 'none',
			fill: '#fffdf7',
			fillStyle: 'solid',
			roughness: 0.8
		})
	);
	const shadePaths = $derived(
		shadedPiece
			? sketchPath(shadedPiece.d, {
					seed: seed + 11,
					stroke: INK,
					strokeWidth: 4.5,
					fill: SHADE,
					fillStyle: 'hachure',
					hachureGap: 6,
					hachureAngle: -41,
					fillWeight: 2.6,
					roughness: 0.7
				})
			: []
	);
	const cutPaths = $derived(
		split.cuts.flatMap(([x1, y1, x2, y2], i) => sketchLine(x1, y1, x2, y2, { seed: seed + 20 + i, stroke: INK, strokeWidth: 3, roughness: 0.7 }))
	);
	const outlinePaths = $derived(sketchPath(split.outline, { seed, stroke: INK, strokeWidth: 3.5, roughness: 0.8 }));
</script>

<svg viewBox="0 0 200 200" style:width={size} role="img" aria-label={label}>
	<Sketch paths={bgPaths} />
	<Sketch paths={shadePaths} />
	<Sketch paths={cutPaths} />
	<Sketch paths={outlinePaths} />
	{#if numberPieces}
		{#each split.pieces as piece, i (i)}
			<text x={piece.cx} y={piece.cy} text-anchor="middle" dominant-baseline="central" class="num">{i + 1}</text>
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
		font-size: 24px;
		font-weight: 700;
		fill: var(--ink);
		paint-order: stroke;
		stroke: #fffdf7;
		stroke-width: 6px;
		stroke-linejoin: round;
	}
</style>
