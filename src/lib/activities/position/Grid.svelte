<script lang="ts">
	import { OPTION_LETTERS, simulate, type Cell, type Dir, type Route } from '$lib/math/position';
	import { sketchLine, sketchPolygon, sketchRect, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * A route grid: the start square with the walker's arrow, lettered squares to choose from, and,
	 * in the demo, the squares walked so far after `done` moves with the walker's arrow where it is.
	 */
	let { route, options = [], done = -1, size }: { route: Route; options?: Cell[]; done?: number; size: string } = $props();

	const S = 20;
	const ROT: Record<Dir, number> = { arriba: 0, derecha: 90, abajo: 180, izquierda: 270 };
	const grid = $derived.by(() => {
		const o = { seed: 3, stroke: 'var(--ink)', strokeWidth: 1, roughness: 0.6 };
		const p: SketchPath[] = [];
		for (let x = 0; x <= route.w; x++) p.push(...sketchLine(x * S, 0, x * S, route.h * S, o));
		for (let y = 0; y <= route.h; y++) p.push(...sketchLine(0, y * S, route.w * S, y * S, o));
		return p;
	});
	const sofar = $derived(done < 0 ? null : simulate({ ...route, moves: route.moves.slice(0, done) }));
	const start = $derived(
		sketchRect(route.start[0] * S + 2, route.start[1] * S + 2, S - 4, S - 4, { seed: 5, stroke: 'none', fill: '#9fd4a8', fillStyle: 'solid' })
	);
	const trail = $derived(
		sofar
			? sofar.path
					.slice(1)
					.flatMap(([x, y], i) => sketchRect(x * S + 4, y * S + 4, S - 8, S - 8, { seed: 9 + i, stroke: 'none', fill: '#f5c542', fillStyle: 'solid' }))
			: []
	);
	const arrow = (seed: number) =>
		sketchPolygon(
			[
				[0, -7],
				[6, 5],
				[0, 2],
				[-6, 5]
			],
			{ seed, stroke: 'var(--ink)', strokeWidth: 1.5, fill: 'var(--ink)', fillStyle: 'solid' }
		);
	const walker = $derived(sofar ?? { cell: route.start, facing: route.facing });
</script>

<svg class="grid" viewBox="-2 -2 {route.w * S + 4} {route.h * S + 4}" style:width={size} role="img" aria-label="Cuadrícula">
	<Sketch paths={start} />
	<Sketch paths={trail} />
	<Sketch paths={grid} />
	{#each options as [x, y], i (i)}
		<text x={x * S + S / 2} y={y * S + S / 2 + 5.5} class="letter">{OPTION_LETTERS[i]}</text>
	{/each}
	<g transform="translate({walker.cell[0] * S + S / 2} {walker.cell[1] * S + S / 2}) rotate({ROT[walker.facing]})">
		<Sketch paths={arrow(11)} />
	</g>
</svg>

<style>
	.grid {
		display: block;
		height: auto;
		max-width: 100%;
	}
	.letter {
		font-size: 15px;
		font-weight: bold;
		text-anchor: middle;
		fill: var(--ink);
	}
</style>
