<script lang="ts">
	import { sketchCircle, sketchLine, sketchRect, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import type { TablesPicture } from './activity';

	/**
	 * Equal groups as rows of dots, one row per group, split in fives so they can be counted, or after `split` dots to show a strategy's two parts.
	 * With `counts`, the running count is written at the end of each row. `crossed` dots at the end of each row are drawn
	 * hollow and crossed out, and left out of the count. Nothing relies on colour.
	 */
	let { picture }: { picture: TablesPicture } = $props();

	const CELL = 24;
	const ROW = 34;
	const PAD = 8;
	const FIVE = 8;
	const SPLIT = 18;
	const LABEL = 44;

	const dot = sketchCircle(CELL / 2, CELL / 2, CELL - 8, { seed: 5, stroke: 'var(--ink)', strokeWidth: 2, fill: 'var(--ink)', fillStyle: 'solid' });

	const hollow = sketchCircle(CELL / 2, CELL / 2, CELL - 8, { seed: 6, stroke: 'var(--ink)', strokeWidth: 2 });
	const cross = sketchLine(2, CELL - 2, CELL - 2, 2, { seed: 7, stroke: 'var(--ink)', strokeWidth: 2.5 });

	const x = (c: number) => {
		const gap = picture.split ? SPLIT : FIVE;
		return PAD + c * CELL + (c >= (picture.split ?? 5) ? gap : 0);
	};
	const kept = $derived(picture.cols - (picture.crossed ?? 0));
	const rowW = $derived(x(picture.cols - 1) + CELL + PAD);
	const w = $derived(rowW + (picture.counts ? LABEL : 0));
	const h = $derived(picture.rows * ROW + 4);
	const boxes = $derived(
		Array.from({ length: picture.rows }, (_, r) => sketchRect(2, r * ROW + 2, rowW - 4, ROW - 6, { seed: 40 + r, stroke: 'var(--ink)', strokeWidth: 1.5 }))
	);
	const label = $derived(
		`${picture.rows} ${picture.rows === 1 ? 'grupo' : 'grupos'} de ${picture.cols} puntos${picture.crossed ? `, con ${picture.crossed} tachado en cada grupo` : ''}.`
	);
</script>

<svg class="rows" viewBox="-2 -2 {w + 4} {h + 4}" role="img" aria-label={label}>
	{#each boxes as b, r (r)}
		<Sketch paths={b} />
		{#each Array.from({ length: picture.cols }) as _, c (c)}
			<g transform="translate({x(c)} {r * ROW + 3})">
				{#if c < kept}<Sketch paths={dot} />{:else}<Sketch paths={hollow} /><Sketch paths={cross} />{/if}
			</g>
		{/each}
		{#if picture.counts}
			<text x={rowW + 6} y={r * ROW + ROW / 2 + 3}>{(r + 1) * kept}</text>
		{/if}
	{/each}
</svg>

<style>
	.rows {
		width: 100%;
		max-width: 30rem;
		max-height: 45cqb;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.rows {
			max-height: 24cqb;
		}
	}
	text {
		font-family: var(--digits);
		font-size: 18px;
		fill: var(--ink);
	}
</style>
