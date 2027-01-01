<script lang="ts">
	import { formatMoney } from '$lib/math/money';
	import { sketchLine, sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Counting up the change on an empty number line (not to scale): it starts at the price, each coin
	 * is a hop, and the amount paid is the goal, marked with a flag and «pagas». `landings` labels where
	 * each hop lands; without it only the price and the amount paid are labelled.
	 */
	let { price, paid, coins, landings = true }: { price: number; paid: number; coins: readonly number[]; landings?: boolean } = $props();

	const W = 480;
	const Y = 56;
	const ends = $derived(coins.reduce<number[]>((a, c) => [...a, a.at(-1)! + c], [price]));
	const points = $derived([...new Set([...ends, paid])].sort((a, b) => a - b));
	const step = $derived((W - 80) / Math.max(1, points.length - 1));
	const x = (v: number) => 40 + points.indexOf(v) * step;
	const row = (v: number) => (points.length > 5 && points.indexOf(v) % 2 ? 1 : 0);
	const labelled = (v: number) => v === price || v === paid || landings;

	const hops = $derived(
		ends.slice(1).map((to, i) => {
			const [x0, x1] = [x(ends[i]), x(to)];
			const cy = Y - Math.min(40, 14 + (x1 - x0) / 3);
			const o = { seed: 20 + i, stroke: 'var(--ink)', strokeWidth: 2.5 };
			return [
				...sketchPath(`M ${x0} ${Y - 4} Q ${(x0 + x1) / 2} ${cy} ${x1} ${Y - 4}`, o),
				...sketchLine(x1, Y - 4, x1 - 9, Y - 16, o),
				...sketchLine(x1, Y - 4, x1 + 3, Y - 18, o)
			];
		})
	);
</script>

<svg class="money-line" viewBox="0 0 {W} {Y + 68}" role="img" aria-label="Recta de la vuelta, desde {formatMoney(price)} hasta {formatMoney(paid)}">
	<Sketch paths={sketchLine(16, Y, W - 16, Y, { seed: 3, stroke: 'var(--ink)', strokeWidth: 2.5 })} />
	{#each points as v, i (v)}
		<Sketch paths={sketchLine(x(v), Y - 10, x(v), Y + 10, { seed: 40 + i, stroke: 'var(--ink)', strokeWidth: v === paid ? 4 : 2 })} />
		{#if labelled(v)}
			<text
				class={{ goal: v === paid }}
				text-anchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
				x={x(v) + (i === 0 ? -14 : i === points.length - 1 ? 14 : 0)}
				y={Y + 32 + row(v) * 26}
			>
				{formatMoney(v)}
			</text>
		{/if}
	{/each}
	<text class="small" text-anchor="end" x={x(paid) + 14} y={Y - 18 - (ends.includes(paid) ? 26 : 0)}>pagas</text>
	{#each hops as h, i (i)}
		<Sketch paths={h} />
	{/each}
</svg>

<style>
	.money-line {
		width: 100%;
		max-height: 100%;
	}
	text {
		font-family: var(--digits, sans-serif);
		font-size: 24px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.goal {
		text-decoration: underline;
	}
	.small {
		font-size: 20px;
	}
</style>
