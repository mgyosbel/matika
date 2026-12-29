<script lang="ts">
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { digitsOf } from '$lib/math/long-multiplication';

	/** b rows of a as base-10 blocks in one drawing: hundreds flats (green), tens rods (red), unit cubes (blue). */
	let { a, b }: { a: number; b: number } = $props();

	const U = 8;
	const GAP = 5;
	const ROW = 10 * U + 2 * GAP;
	const COLOUR = ['var(--units)', 'var(--tens)', 'var(--hundreds)'];
	const FILL = ['#cfe0fb', '#f6c9c5', '#cdebd8'];

	// svelte-ignore state_referenced_locally
	const [units, tens = 0, hundreds = 0] = digitsOf(a);
	const piece = (place: number, x: number, y: number, seed: number) => {
		const [w, h] = place === 2 ? [10 * U, 10 * U] : place === 1 ? [U, 10 * U] : [U, U];
		return sketchRect(x, y + 10 * U - h, w, h, { seed, stroke: COLOUR[place], fill: FILL[place], fillStyle: 'solid', roughness: 0.8 });
	};
	const pieces = (y: number, row: number) => {
		const out = [];
		let x = 0;
		for (const [place, count] of [
			[2, hundreds],
			[1, tens],
			[0, units]
		] as const) {
			for (let i = 0; i < count; i++) {
				out.push(...piece(place, x, y, row * 50 + place * 10 + i + 1));
				x += (place === 2 ? 10 * U : U) + GAP;
			}
			if (count) x += GAP * 2;
		}
		return { paths: out, width: x };
	};
	// svelte-ignore state_referenced_locally
	const rows = Array.from({ length: b }, (_, r) => pieces(GAP + r * ROW, r));
	const width = Math.max(...rows.map((r) => r.width));
	// svelte-ignore state_referenced_locally
	const height = b * ROW;
</script>

<svg class="mul-blocks" viewBox="-4 0 {width + 8} {height}" role="img" aria-label="{b} filas de {a}">
	{#each rows as r, i (i)}<Sketch paths={r.paths} />{/each}
</svg>

<style>
	.mul-blocks {
		display: block;
		width: min(100%, 34rem);
		max-height: 45cqb;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.mul-blocks {
			max-height: 32cqb;
		}
	}
	@media (max-height: 500px) {
		.mul-blocks {
			max-height: 50cqb;
		}
	}
</style>
