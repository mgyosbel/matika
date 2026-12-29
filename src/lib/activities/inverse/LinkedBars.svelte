<script lang="ts">
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js part–part–whole linked bars for addition/subtraction fact families.
	 * Total bar sits on top (solid warm yellow); the two parts sit underneath ending together
	 * (solid blue vs hatched orange so they differ by pattern as well as colour).
	 */
	let { a, b, seed = 10 }: { a: number; b: number; seed?: number } = $props();

	const total = $derived(a + b);
	const W = 340;
	const X = 20;
	const FULL = 300;
	const H = 36;
	// Keep bars legible even for very skewed ratios.
	const splitW = $derived(Math.max(54, Math.min(FULL - 54, Math.round((a / Math.max(total, 1)) * FULL))));

	const topBar = $derived(sketchRect(X, 12, FULL, H, { seed, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#ffe27a', fillStyle: 'solid' }));
	const leftBar = $derived(
		sketchRect(X, 58, splitW, H, {
			seed: seed + 2,
			stroke: 'var(--ink)',
			strokeWidth: 2.5,
			fill: '#dcebfa',
			fillStyle: 'solid'
		})
	);
	const rightBar = $derived(
		sketchRect(X + splitW, 58, FULL - splitW, H, {
			seed: seed + 4,
			stroke: 'var(--ink)',
			strokeWidth: 2.5,
			fill: '#fde5cf',
			fillStyle: 'hachure',
			hachureGap: 6,
			fillWeight: 1.8
		})
	);
</script>

<svg class="bars" viewBox="0 0 {W} 106" role="img" aria-label="Barras: arriba el total {total}; abajo las partes {a} y {b}.">
	<Sketch paths={topBar} />
	<Sketch paths={leftBar} />
	<Sketch paths={rightBar} />
	<text x={X + FULL / 2} y="37" text-anchor="middle" class="num">{total}</text>
	<text x={X + splitW / 2} y="83" text-anchor="middle" class="num">{a}</text>
	<text x={X + splitW + (FULL - splitW) / 2} y="83" text-anchor="middle" class="num">{b}</text>
</svg>

<style>
	.bars {
		display: block;
		width: min(100%, 22rem);
		height: auto;
		max-height: 28cqb;
	}
	.num {
		font-family: var(--digits);
		font-size: 22px;
		font-weight: 700;
		fill: var(--ink);
	}
	@media (max-height: 500px) {
		.bars {
			width: min(100%, 15rem);
			max-height: 30cqb;
		}
	}
</style>
