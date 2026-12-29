<script lang="ts">
	import type { Family } from '$lib/math/inverse';
	import { sketchCircle, sketchLine, sketchPolygon, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js fact-family triangle.
	 * Top vertex (circle, warm yellow) holds the total/product; bottom vertices (squares, distinct fills)
	 * hold the two parts/factors, so they differ by shape as well as colour. Any `null` vertex renders
	 * as a dashed «?» box and is never leaked in `aria-label`.
	 */
	let {
		family,
		top,
		left,
		right,
		seed = 1
	}: {
		family: Family;
		top: number | null;
		left: number | null;
		right: number | null;
		seed?: number;
	} = $props();

	const W = 300;
	const H = 196;
	const TOP = { x: 150, y: 42 };
	const BL = { x: 64, y: 156 };
	const BR = { x: 236, y: 156 };

	const triangle = $derived(
		sketchPolygon(
			[
				[TOP.x, TOP.y],
				[BL.x, BL.y],
				[BR.x, BR.y]
			],
			{ seed, stroke: 'var(--ink)', strokeWidth: 2.5 }
		)
	);

	const topShape = $derived(
		top === null
			? sketchRect(TOP.x - 32, TOP.y - 26, 64, 52, {
					seed: seed + 2,
					stroke: 'var(--ink)',
					strokeWidth: 2.5,
					strokeLineDash: [6, 4],
					fill: '#fff',
					fillStyle: 'solid'
				})
			: sketchCircle(TOP.x, TOP.y, 64, {
					seed: seed + 2,
					stroke: 'var(--ink)',
					strokeWidth: 2.5,
					fill: '#ffe27a',
					fillStyle: 'solid'
				})
	);

	const leftShape = $derived(
		sketchRect(BL.x - 32, BL.y - 25, 64, 50, {
			seed: seed + 4,
			stroke: 'var(--ink)',
			strokeWidth: 2.5,
			...(left === null ? { strokeLineDash: [6, 4] } : {}),
			fill: left === null ? '#fff' : '#dcebfa',
			fillStyle: 'solid'
		})
	);

	const rightShape = $derived(
		sketchRect(BR.x - 32, BR.y - 25, 64, 50, {
			seed: seed + 6,
			stroke: 'var(--ink)',
			strokeWidth: 2.5,
			...(right === null ? { strokeLineDash: [6, 4] } : {}),
			fill: right === null ? '#fff' : '#f7ba82',
			fillStyle: right === null ? 'solid' : 'hachure',
			hachureGap: 7,
			fillWeight: 1.6
		})
	);

	const midLine = $derived(
		sketchLine(TOP.x - 24, 118, TOP.x + 24, 118, {
			seed: seed + 8,
			stroke: 'var(--pencil)',
			strokeWidth: 1.5
		})
	);

	const ops = $derived(family === 'addsub' ? { inv: '−', dir: '+' } : { inv: ':', dir: '×' });

	const partLabel = (n: number | null) => (n === null ? 'falta un número' : String(n));
	const aria = $derived(`Triángulo de operaciones: arriba ${partLabel(top)}, abajo ${partLabel(left)} y ${partLabel(right)}.`);
</script>

<svg class="triangle" viewBox="0 0 {W} {H}" role="img" aria-label={aria}>
	<Sketch paths={triangle} />
	<Sketch paths={topShape} />
	<Sketch paths={leftShape} />
	{#if right !== null}<rect x={BR.x - 32} y={BR.y - 25} width="64" height="50" rx="2" fill="#fff7ee" />{/if}
	<Sketch paths={rightShape} />
	<Sketch paths={midLine} />

	<text x={TOP.x} y={TOP.y + 9} text-anchor="middle" class={['num', { hole: top === null }]}>{top ?? '?'}</text>
	<text x={BL.x} y={BL.y + 9} text-anchor="middle" class={['num', { hole: left === null }]}>{left ?? '?'}</text>
	<text x={BR.x} y={BR.y + 9} text-anchor="middle" class={['num', { hole: right === null }]}>{right ?? '?'}</text>

	<text x={TOP.x} y="109" text-anchor="middle" class="op">{ops.inv}</text>
	<text x={TOP.x} y="140" text-anchor="middle" class="op">{ops.dir}</text>
</svg>

<style>
	.triangle {
		display: block;
		width: min(100%, 19rem);
		height: auto;
		max-height: 44cqb;
	}
	.num {
		font-family: var(--digits);
		font-size: 26px;
		font-weight: 700;
		fill: var(--ink);
		paint-order: stroke;
		stroke: rgba(255, 255, 255, 0.9);
		stroke-width: 5px;
		stroke-linejoin: round;
	}
	.hole {
		fill: var(--warn);
	}
	.op {
		font-family: var(--digits);
		font-size: 20px;
		font-weight: 700;
		fill: var(--pencil);
	}
	@media (max-height: 500px) {
		.triangle {
			width: min(100%, 13rem);
			max-height: 52cqb;
		}
	}
</style>
