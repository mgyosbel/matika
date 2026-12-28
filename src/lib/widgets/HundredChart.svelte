<script lang="ts">
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';

	/**
	 * The hundred chart (1–100), or a few of its rows. Digits use the place-value colours; `hidden`
	 * shows a "?" box, `step` shades the numbers reached hopping by that step. Tapping a number says it.
	 */
	let {
		hidden,
		step,
		rows = [0, 9],
		size = 42
	}: { hidden?: number; step?: number; rows?: [number, number]; size?: number } = $props();

	const nRows = $derived(rows[1] - rows[0] + 1);
	const W = $derived(size * 10);
	const H = $derived(size * nRows);
	const grid = $derived([
		...sketchRect(2, 2, W, H, { seed: 3, stroke: 'var(--ink)', strokeWidth: 2.5 }),
		...Array.from({ length: 9 }, (_, i) => sketchLine(2 + (i + 1) * size, 2, 2 + (i + 1) * size, 2 + H, { seed: 10 + i, stroke: 'var(--pencil)', strokeWidth: 1 })).flat(),
		...Array.from({ length: nRows - 1 }, (_, i) => sketchLine(2, 2 + (i + 1) * size, 2 + W, 2 + (i + 1) * size, { seed: 30 + i, stroke: 'var(--pencil)', strokeWidth: 1 })).flat()
	]);
	const cells = $derived(Array.from({ length: nRows * 10 }, (_, i) => rows[0] * 10 + i + 1));
	let lit: number | null = $state(null);

	function tap(n: number) {
		if (n === hidden) return;
		lit = n;
		speak(String(n));
	}
</script>

<div class="chart" style:width="{W + 4}px" style:height="{H + 4}px" style:--size="{size}px">
	<svg width={W + 4} height={H + 4}><Sketch paths={grid} /></svg>
	{#each cells as n, i (n)}
		<button
			class={['cell', { hop: step !== undefined && n % step === 0, hole: n === hidden, lit: lit === n }]}
			style:left="{2 + (i % 10) * size}px"
			style:top="{2 + Math.floor(i / 10) * size}px"
			onclick={() => tap(n)}
			aria-label={n === hidden ? 'hueco' : String(n)}
		>
			{#if n === hidden}?{:else if n === 100}<span class="h">1</span><span class="t">0</span><span class="u">0</span>{:else}{#if n >= 10}<span class="t">{Math.floor(n / 10)}</span>{/if}<span class="u">{n % 10}</span>{/if}
		</button>
	{/each}
</div>

<style>
	.chart {
		position: relative;
	}
	svg {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.cell {
		position: absolute;
		width: var(--size);
		height: var(--size);
		background: none;
		border: none;
		padding: 0;
		font-family: var(--digits);
		font-size: calc(var(--size) * 0.5);
		font-weight: 700;
		line-height: 1;
	}
	.hop {
		background: #ffe27a;
		border-radius: 50%;
	}
	.hole {
		background: #fff6d6;
		outline: 3px dashed var(--warn);
		outline-offset: -5px;
		color: var(--warn);
	}
	.lit {
		background: #d9e6fb;
	}
	.t {
		color: var(--tens);
	}
	.u {
		color: var(--units);
	}
	.h {
		color: var(--hundreds);
	}
</style>
