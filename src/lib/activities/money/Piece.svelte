<script lang="ts">
	import { isCoin, moneyWords, pieceName } from '$lib/math/money';
	import { sketchCircle, sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * One hand-drawn euro coin or note, with its value printed on it. Coins differ by size (true to
	 * scale) and rim: 1, 2 and 5 céntimos have one plain rim; 10, 20 and 50 a double rim (20 also
	 * notched); 1 and 2 euros a thick ring round a centre. Notes are rectangles, longer as they grow.
	 * Colour is only an extra. `unit` is the CSS width of a 2-euro coin.
	 */
	let { value, unit = 'var(--coin, 3.4rem)' }: { value: number; unit?: string } = $props();

	/** Diameters in mm, and note lengths in mm. */
	const SIZE: Record<number, number> = {
		1: 16.25,
		2: 18.75,
		5: 21.25,
		10: 19.75,
		20: 22.25,
		50: 24.25,
		100: 23.25,
		200: 25.75,
		500: 120,
		1000: 127,
		2000: 133,
		5000: 140
	};
	const NOTE: Record<number, string> = { 500: '#d7d9dc', 1000: '#f2b8b0', 2000: '#b9cff2', 5000: '#f6c98d' };
	const COPPER = '#e2a274';
	const GOLD = '#f0d27a';
	const SILVER = '#dfe3e6';
	const ink = 'var(--ink, #222)';

	const coin = $derived(isCoin(value));
	const width = $derived(coin ? `calc(${unit} * ${(SIZE[value] / 25.75).toFixed(3)})` : `calc(${unit} * ${((2.3 * SIZE[value]) / 140).toFixed(3)})`);
	const big = $derived(value >= 100 ? String(value / 100) : String(value));
	const small = $derived(value >= 100 ? '€' : 'cts');

	const paths = $derived.by(() => {
		if (!coin) {
			const w = SIZE[value];
			return [
				...sketchRect(2, 2, w - 4, 66, { seed: value, stroke: ink, strokeWidth: 2.5, fill: NOTE[value], fillStyle: 'solid', roughness: 0.8 }),
				...sketchRect(10, 10, 26, 50, { seed: value + 1, stroke: ink, strokeWidth: 1.2, roughness: 0.9 }),
				...sketchLine(w - 30, 12, w - 30, 58, { seed: value + 2, stroke: ink, strokeWidth: 1.2 })
			];
		}
		const o = { seed: value, stroke: ink, roughness: 0.6, fillStyle: 'solid' as const };
		if (value >= 100)
			return [
				...sketchCircle(0, 0, 96, { ...o, strokeWidth: 3, fill: value === 100 ? GOLD : SILVER }),
				...sketchCircle(0, 0, 66, { ...o, seed: value + 1, strokeWidth: 3, fill: value === 100 ? SILVER : GOLD })
			];
		if (value >= 10) {
			const notches =
				value === 20
					? Array.from({ length: 7 }, (_, i) => {
							const a = (i * 2 * Math.PI) / 7;
							return sketchLine(44 * Math.sin(a), -44 * Math.cos(a), 49 * Math.sin(a), -49 * Math.cos(a), {
								seed: 30 + i,
								stroke: ink,
								strokeWidth: 4,
								roughness: 0.3
							});
						}).flat()
					: [];
			return [
				...sketchCircle(0, 0, 96, { ...o, strokeWidth: 2.5, fill: GOLD }),
				...sketchCircle(0, 0, 80, { ...o, seed: value + 1, strokeWidth: 1.5 }),
				...notches
			];
		}
		return sketchCircle(0, 0, 96, { ...o, strokeWidth: 2.5, fill: COPPER });
	});
</script>

<svg class="piece" class:note={!coin} viewBox={coin ? '-50 -50 100 100' : `0 0 ${SIZE[value]} 70`} style:width role="img" aria-label={pieceName(value)}>
	<title>{moneyWords(value)}</title>
	<Sketch {paths} />
	{#if coin}
		<text class="big" y={value >= 100 ? -2 : -6} font-size={value >= 100 ? 34 : 36}>{big}</text>
		<text class="small" y={value >= 100 ? 22 : 24} font-size={value >= 100 ? 22 : 18}>{small}</text>
	{:else}
		<text class="big" x={SIZE[value] / 2 + 6} y="38" font-size="30">{big}&nbsp;€</text>
		<text class="small" x="23" y="36" font-size="13">{big}</text>
	{/if}
</svg>

<style>
	.piece {
		display: block;
		flex: none;
		max-width: 100%;
	}
	text {
		font-family: var(--digits, sans-serif);
		font-weight: 700;
		text-anchor: middle;
		dominant-baseline: middle;
		fill: var(--ink, #222);
		pointer-events: none;
	}
</style>
