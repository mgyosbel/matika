<script lang="ts">
	import { signedInt } from '$lib/math/negative';
	import { sketchLine, sketchPolygon, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn Rough.js building cross-section with upper floors (+), ground floor (0),
	 * and hatched basements (−). No device emoji.
	 */
	let {
		floor,
		min = -3,
		max = 4,
		jump = null,
		reveal = false,
		showFloor = false,
		seed = 37
	}: {
		floor: number;
		min?: number;
		max?: number;
		jump?: number | null;
		reveal?: boolean;
		showFloor?: boolean;
		seed?: number;
	} = $props();

	const W = 236;
	const FLOOR_H = 30;
	const count = $derived(max - min + 1);
	const TOP_Y = 24;
	const H = $derived(TOP_Y + count * FLOOR_H + 18);
	const BLD_X = 60;
	const BLD_W = 104;
	const SHAFT_X = BLD_X + BLD_W - 44;
	const SHAFT_W = 34;

	const floors = $derived(Array.from({ length: count }, (_, i) => max - i));
	const rowTop = (f: number) => TOP_Y + (max - f) * FLOOR_H;
	const rowMid = (f: number) => rowTop(f) + FLOOR_H / 2;
	const groundY = $derived(rowTop(0) + FLOOR_H);

	const buildingPaths = $derived([
		...sketchRect(BLD_X, TOP_Y, BLD_W, count * FLOOR_H, { seed, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#fffdf4', fillStyle: 'solid' }),
		// Underground hatched basement zone below ground level
		...sketchRect(BLD_X, rowTop(-1), BLD_W, Math.abs(min) * FLOOR_H, {
			seed: seed + 1,
			stroke: 'var(--ink)',
			strokeWidth: 1.5,
			fill: '#c8d0db',
			fillStyle: 'hachure',
			hachureGap: 6
		}),
		// Ground line extending left and right
		...sketchLine(16, groundY, W - 16, groundY, { seed: seed + 2, stroke: 'var(--ink)', strokeWidth: 3 }),
		// Elevator shaft
		...sketchRect(SHAFT_X, TOP_Y + 2, SHAFT_W, count * FLOOR_H - 4, { seed: seed + 3, stroke: 'var(--ink)', strokeWidth: 1.6 })
	]);

	const cabFloor = $derived(jump !== null && reveal ? floor + jump : floor);
	const cabPaths = $derived(
		sketchRect(SHAFT_X + 3, rowTop(cabFloor) + 4, SHAFT_W - 6, FLOOR_H - 8, {
			seed: seed + 4,
			stroke: 'var(--ink)',
			strokeWidth: 2.2,
			fill: '#ffe27a',
			fillStyle: 'solid'
		})
	);

	const jumpPaths = $derived.by(() => {
		if (jump === null) return [];
		const ax = BLD_X + BLD_W + 22;
		const y1 = rowMid(floor);
		const y2 = rowMid(floor + jump);
		const up = jump > 0;
		const d = up ? 1 : -1;
		return [
			...sketchLine(ax, y1, ax, y2 + d * 4, { seed: seed + 5, stroke: 'var(--ink)', strokeWidth: 2.5 }),
			...sketchPolygon(
				[
					[ax, y2 - d * 3],
					[ax - 7, y2 + d * 9],
					[ax + 7, y2 + d * 9]
				],
				{ seed: seed + 6, stroke: 'var(--ink)', strokeWidth: 2, fill: 'var(--ink)', fillStyle: 'solid' }
			)
		];
	});

	const aria = $derived(
		jump !== null
			? `Edificio: ascensor en planta ${signedInt(floor)} que ${jump > 0 ? 'sube' : 'baja'} ${Math.abs(jump)}`
			: showFloor || reveal
				? `Edificio: ascensor en planta ${signedInt(floor)}`
				: 'Edificio con el ascensor en una planta para leer'
	);
</script>

<svg class="building" viewBox="0 0 {W} {H}" role="img" aria-label={aria}>
	<Sketch paths={buildingPaths} />

	{#each floors as f (f)}
		{@const y = rowTop(f)}
		<line class="floor-line" x1={BLD_X} y1={y + FLOOR_H} x2={SHAFT_X} y2={y + FLOOR_H} />
		<text class={['lbl', { zero: f === 0 }]} x={BLD_X - 10} y={rowMid(f) + 6}>{signedInt(f)}</text>
		{#if f === 0}
			<text class="ground-lbl" x={BLD_X + 28} y={rowMid(f) + 5}>calle</text>
		{:else if f > 0}
			<rect class="win" x={BLD_X + 12} y={y + 8} width="16" height="14" rx="2" />
			<rect class="win" x={BLD_X + 34} y={y + 8} width="16" height="14" rx="2" />
		{:else}
			<text class="sub-lbl" x={BLD_X + 28} y={rowMid(f) + 5}>sót.</text>
		{/if}
	{/each}

	<Sketch paths={cabPaths} />

	{#if jump !== null}
		<Sketch paths={jumpPaths} />
		<text class="jump-lbl" x={BLD_X + BLD_W + 34} y={(rowMid(floor) + rowMid(floor + jump)) / 2 + 6}>{signedInt(jump)}</text>
	{:else if showFloor || reveal}
		<text class="tag" x={BLD_X + BLD_W + 14} y={rowMid(floor) + 6}>{signedInt(floor)}</text>
	{:else}
		<text class="tag q" x={BLD_X + BLD_W + 14} y={rowMid(floor) + 6}>?</text>
	{/if}
</svg>

<style>
	.building {
		width: auto;
		height: clamp(8.5rem, 48cqb, 17.5rem);
		max-width: 100%;
	}
	.floor-line {
		stroke: var(--ink);
		stroke-width: 1.4;
		opacity: 0.65;
	}
	.win {
		fill: #dce6f5;
		stroke: var(--ink);
		stroke-width: 1.3;
	}
	.lbl {
		font-family: var(--digits);
		font-size: 16px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: end;
	}
	.lbl.zero {
		font-size: 18px;
	}
	.ground-lbl,
	.sub-lbl {
		font-family: var(--hand);
		font-size: 12px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: middle;
	}
	.tag {
		font-family: var(--digits);
		font-size: 20px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: start;
	}
	.tag.q {
		fill: var(--warn);
		font-size: 24px;
	}
	.jump-lbl {
		font-family: var(--digits);
		font-size: 18px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: start;
	}
	@media (max-height: 500px) {
		.building {
			height: min(64vh, 13.5rem);
		}
	}
</style>
