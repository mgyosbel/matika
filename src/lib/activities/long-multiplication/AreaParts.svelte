<script lang="ts">
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * b × a as a rectangle a wide and b tall, cut into b's tens (red, on top) and its units (blue), each part labelled
	 * with its multiplication (20 × 34, 6 × 34). Drawn to scale for a two-digit a, with a light line every ten; a wider a
	 * keeps the same proportions as 99 so the picture stays readable.
	 */
	let { a, b }: { a: number; b: number } = $props();

	const S = 4;
	const L = 34;
	// svelte-ignore state_referenced_locally
	const tens = b - (b % 10);
	// svelte-ignore state_referenced_locally
	const units = b % 10;
	// svelte-ignore state_referenced_locally
	const w = Math.min(a, 99) * S;
	const ht = tens * S;
	const hu = units * S;
	// svelte-ignore state_referenced_locally
	const grid = a < 100 ? Array.from({ length: Math.floor((a - 1) / 10) }, (_, i) => (i + 1) * 10 * S) : [];
	const rows = Array.from({ length: Math.floor(tens / 10) - 1 }, (_, i) => (i + 1) * 10 * S);
	const paths = [
		...sketchRect(L, L, w, ht, {
			seed: 1,
			stroke: 'var(--tens)',
			fill: 'color-mix(in srgb, var(--tens) 22%, var(--paper))',
			fillStyle: 'solid',
			roughness: 0.7
		}),
		...sketchRect(L, L + ht, w, hu, {
			seed: 2,
			stroke: 'var(--units)',
			fill: 'color-mix(in srgb, var(--units) 22%, var(--paper))',
			fillStyle: 'solid',
			roughness: 0.7
		}),
		...grid.flatMap((x, i) => sketchLine(L + x, L, L + x, L + ht + hu, { seed: 10 + i, stroke: 'var(--pencil)', roughness: 0.4 })),
		...rows.flatMap((y, i) => sketchLine(L, L + y, L + w, L + y, { seed: 40 + i, stroke: 'var(--pencil)', roughness: 0.4 }))
	];
	const big = Math.min(ht * 0.4, 34);
	const small = Math.min(Math.max(hu * 0.7, 14), 26);
</script>

<svg class="area-parts" viewBox="0 0 {L + w + 6} {L + ht + hu + 6}" role="img" aria-label="{b} × {a}: {tens} × {a} y {units} × {a}">
	<Sketch {paths} />
	<text x={L + w / 2} y={L - 8} text-anchor="middle" class="label">{a}</text>
	<text x={L - 6} y={L + ht / 2} text-anchor="end" dominant-baseline="middle" class="label tens">{tens}</text>
	<text x={L - 6} y={L + ht + hu / 2} text-anchor="end" dominant-baseline="middle" class="label units">{units}</text>
	<text x={L + w / 2} y={L + ht / 2} text-anchor="middle" dominant-baseline="middle" class="part" font-size={big}>{tens} × {a}</text>
	<text x={L + w / 2} y={L + ht + hu / 2} text-anchor="middle" dominant-baseline="middle" class="part" font-size={small}>{units} × {a}</text>
</svg>

<style>
	.area-parts {
		display: block;
		width: min(100%, 30rem);
		max-height: 48cqb;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.area-parts {
			max-height: 34cqb;
		}
	}
	@media (max-height: 500px) {
		.area-parts {
			max-height: 52cqb;
		}
	}
	text {
		font-family: var(--digits);
		font-weight: 700;
		fill: var(--ink);
	}
	.label {
		font-size: 22px;
	}
	.tens {
		fill: var(--tens);
	}
	.units {
		fill: var(--units);
	}
	.part {
		paint-order: stroke;
		stroke: var(--paper);
		stroke-width: 4px;
	}
</style>
