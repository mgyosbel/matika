<script lang="ts">
	import FractionText from '../fractions/FractionText.svelte';
	import { fractionWords, type FractionValue } from '$lib/math/fractions';
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Aligned hand-drawn Rough.js fraction bars sharing the exact same whole length.
	 * Colour-blind safe: each row differs in hatch angle/pattern AND has crisp ink borders.
	 * Uses a CSS grid so every bar column has identical pixel width and vertical alignment.
	 */
	let {
		items,
		showLabels = true,
		seed = 1,
		maxWidth = '24rem',
		label
	}: {
		items: FractionValue[];
		showLabels?: boolean;
		seed?: number;
		maxWidth?: string;
		label?: string;
	} = $props();

	const BAR_X = 4;
	const BAR_Y = 4;
	const BAR_W = 252;
	const BAR_H = 28;
	const INK = 'var(--ink)';

	const STYLES = [
		{ fill: '#4a86e8', fillStyle: 'hachure' as const, angle: -41 },
		{ fill: '#e69138', fillStyle: 'hachure' as const, angle: 41 },
		{ fill: '#2e8b57', fillStyle: 'cross-hatch' as const, angle: 0 }
	];

	function barPaths(f: FractionValue, rowIndex: number) {
		const style = STYLES[rowIndex % STYLES.length];
		const rowSeed = seed + rowIndex * 29;
		const bg = sketchRect(BAR_X, BAR_Y, BAR_W, BAR_H, {
			seed: rowSeed,
			stroke: 'none',
			fill: '#fffdf7',
			fillStyle: 'solid',
			roughness: 0.5
		});
		const partW = BAR_W / f.den;
		const shadedCount = Math.min(f.num, f.den);
		const shade = Array.from({ length: shadedCount }, (_, i) =>
			sketchRect(BAR_X + i * partW, BAR_Y, partW, BAR_H, {
				seed: rowSeed + 10 + i,
				stroke: INK,
				strokeWidth: 2.2,
				fill: style.fill,
				fillStyle: style.fillStyle,
				hachureAngle: style.angle,
				hachureGap: f.den >= 8 ? 5 : 6.5,
				fillWeight: f.den >= 8 ? 1.8 : 2.3,
				roughness: 0.45
			})
		).flat();
		const cuts = Array.from({ length: f.den - 1 }, (_, i) => {
			const cx = BAR_X + (i + 1) * partW;
			return sketchLine(cx, BAR_Y, cx, BAR_Y + BAR_H, {
				seed: rowSeed + 50 + i,
				stroke: INK,
				strokeWidth: 2.2,
				roughness: 0.45
			});
		}).flat();
		const outline = sketchRect(BAR_X, BAR_Y, BAR_W, BAR_H, {
			seed: rowSeed,
			stroke: INK,
			strokeWidth: 3.1,
			roughness: 0.55
		});
		return { bg, shade, cuts, outline };
	}

	const groupLabel = $derived(label ?? `Barras de la misma longitud: ${items.map((f) => fractionWords(f.num, f.den)).join(', ')}`);
	const rows = $derived(items.map((f, i) => ({ f, paths: barPaths(f, i) })));
</script>

<div class={['bars-grid', { 'no-labels': !showLabels }]} style:max-width={maxWidth} role="img" aria-label={groupLabel}>
	{#each rows as row, i (i)}
		{#if showLabels}
			<div class="bar-label" aria-hidden="true">
				<FractionText num={row.f.num} den={row.f.den} size="clamp(0.95rem, 3.8cqi, 1.35rem)" />
			</div>
		{/if}
		<div class="bar-cell">
			<svg viewBox="0 0 260 36" aria-hidden="true">
				<Sketch paths={row.paths.bg} />
				<Sketch paths={row.paths.shade} />
				<Sketch paths={row.paths.cuts} />
				<Sketch paths={row.paths.outline} />
			</svg>
		</div>
	{/each}
</div>

<style>
	.bars-grid {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: clamp(0.25rem, 1.2cqb, 0.55rem) clamp(0.45rem, 2cqi, 0.85rem);
		width: 100%;
	}
	.bars-grid.no-labels {
		grid-template-columns: minmax(0, 1fr);
	}
	.bar-label {
		display: flex;
		justify-content: center;
		min-width: 1.8rem;
	}
	.bar-cell {
		width: 100%;
		border-left: 1.5px dashed var(--pencil);
		border-right: 1.5px dashed var(--pencil);
		padding-inline: 1px;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
