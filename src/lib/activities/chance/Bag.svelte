<script lang="ts">
	import { bagText, COLOURS, LETTER, type Balls, type Colour } from '$lib/math/chance';
	import { sketchCircle, sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A hand-drawn bag of balls, grouped by colour. Each colour has its own fill (solid, hatched, cross-hatched)
	 * and its letter, so it never relies on colour alone.
	 */
	let { balls }: { balls: Balls } = $props();

	const FILL: Record<Colour, { fill: string; style: string }> = {
		roja: { fill: '#e0524a', style: 'solid' },
		azul: { fill: '#3f74d6', style: 'hachure' },
		verde: { fill: '#2f9e4f', style: 'cross-hatch' }
	};

	const list = $derived(COLOURS.flatMap((c) => Array.from({ length: balls[c] }, () => c)));
	const R = 26;
	const PER_ROW = 4;
	const pos = (i: number, n: number) => {
		const row = Math.floor(i / PER_ROW);
		const inRow = Math.min(PER_ROW, n - row * PER_ROW);
		const col = i % PER_ROW;
		return { x: 160 + (col - (inRow - 1) / 2) * (2 * R + 10), y: 220 - row * (2 * R + 8) };
	};
	const bag = sketchPath('M50 84 C18 125 14 252 52 264 L268 264 C306 252 302 125 270 84 C240 70 80 70 50 84 Z', {
		seed: 3,
		stroke: 'var(--ink)',
		strokeWidth: 3,
		fill: '#f3e6cf',
		fillStyle: 'solid'
	});
	const tie = sketchPath('M110 80 C130 58 190 58 210 80 M140 66 L130 40 M180 66 L190 40', { seed: 5, stroke: 'var(--ink)', strokeWidth: 3 });
	const drawn = $derived(
		list.map((c, i) => {
			const { x, y } = pos(i, list.length);
			return {
				c,
				x,
				y,
				paths: sketchCircle(x, y, 2 * R, {
					seed: 11 + i,
					stroke: 'var(--ink)',
					strokeWidth: 2.5,
					fill: FILL[c].fill,
					fillStyle: FILL[c].style,
					hachureGap: 5,
					fillWeight: 2.5
				})
			};
		})
	);
</script>

<svg class="bag" viewBox="10 30 300 242" role="img" aria-label="Una bolsa con {bagText(balls)}.">
	<Sketch paths={bag} />
	<Sketch paths={tie} />
	{#each drawn as b, i (i)}
		<Sketch paths={b.paths} />
		<circle cx={b.x} cy={b.y} r="11" fill="#fff" stroke="var(--ink)" stroke-width="1.5" />
		<text x={b.x} y={b.y} text-anchor="middle" dominant-baseline="central">{LETTER[b.c]}</text>
	{/each}
</svg>

<style>
	.bag {
		width: 100%;
		max-width: 26rem;
		max-height: 55cqb;
	}
	text {
		font-family: var(--digits);
		font-weight: 700;
		font-size: 16px;
		fill: var(--ink);
	}
</style>
