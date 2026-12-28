<script lang="ts">
	import { bagText, COLOURS, LETTER, type Balls, type Colour } from '$lib/math/chance';
	import { sketchCircle, sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { BAG_PATH, BALL_R, ballLayout } from './bag-layout';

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
	const pos = $derived(ballLayout(list.length));
	const bag = sketchPath(BAG_PATH, {
		seed: 3,
		stroke: 'var(--ink)',
		strokeWidth: 3,
		fill: '#f3e6cf',
		fillStyle: 'solid'
	});
	const tie = sketchPath('M110 80 C130 58 190 58 210 80 M140 66 L130 40 M180 66 L190 40', { seed: 5, stroke: 'var(--ink)', strokeWidth: 3 });
	const drawn = $derived(
		list.map((c, i) => {
			const { x, y } = pos[i];
			return {
				c,
				x,
				y,
				paths: sketchCircle(x, y, 2 * BALL_R, {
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
