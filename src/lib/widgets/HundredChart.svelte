<script lang="ts">
	import { sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';

	/**
	 * The hundred chart (1–100), or a few of its rows. Digits use the place-value colours; `hidden`
	 * shows a "?" box, `step` shades the numbers reached hopping by that step. Tapping a number says it.
	 */
	let { hidden, step, rows = [0, 9], size = 44 }: { hidden?: number; step?: number; rows?: [number, number]; size?: number } = $props();

	const nRows = $derived(rows[1] - rows[0] + 1);
	const W = $derived(size * 10);
	const H = $derived(size * nRows);
	const grid = $derived([
		...sketchRect(2, 2, W, H, { seed: 3, stroke: 'var(--ink)', strokeWidth: 2.5 }),
		...Array.from({ length: 9 }, (_, i) =>
			sketchLine(2 + (i + 1) * size, 2, 2 + (i + 1) * size, 2 + H, { seed: 10 + i, stroke: 'var(--pencil)', strokeWidth: 1 })
		).flat(),
		...Array.from({ length: nRows - 1 }, (_, i) =>
			sketchLine(2, 2 + (i + 1) * size, 2 + W, 2 + (i + 1) * size, { seed: 30 + i, stroke: 'var(--pencil)', strokeWidth: 1 })
		).flat()
	]);
	const cells = $derived(Array.from({ length: nRows * 10 }, (_, i) => rows[0] * 10 + i + 1));
	let lit: number | null = $state(null);

	function tap(n: number) {
		if (n === hidden) return;
		lit = n;
		speak(String(n));
	}
</script>

<div class="chart" style:--max="{size}px" style:--rows={nRows}>
	<svg viewBox="0 0 {W + 4} {H + 4}" preserveAspectRatio="none"><Sketch paths={grid} /></svg>
	{#each cells as n, i (n)}
		<button
			class={['cell', { hop: step !== undefined && n % step === 0, hole: n === hidden, lit: lit === n }]}
			style:left="calc(2px + {i % 10} * var(--size))"
			style:top="calc(2px + {Math.floor(i / 10)} * var(--size))"
			onclick={() => tap(n)}
			aria-label={n === hidden ? 'hueco' : String(n)}
		>
			{#if n === hidden}?{:else if n === 100}<span class="h">1</span><span class="t">0</span><span class="u">0</span>{:else}{#if n >= 10}<span class="t">
						{Math.floor(n / 10)}
					</span>{/if}<span class="u">{n % 10}</span>{/if}
		</button>
	{/each}
</div>

<style>
	/* Ten cells always fit the width: on a phone they shrink below `size` (only the chart does). */
	.chart {
		--size: min(var(--max), (100cqi - 4px) / 10);
		position: relative;
		width: calc(var(--size) * 10 + 4px);
		height: calc(var(--size) * var(--rows) + 4px);
	}
	/* Short landscape phones: ten rows must fit the height too. */
	@media (max-height: 500px) {
		.chart {
			--size: min(var(--max), (100cqi - 4px) / 10, 8vh);
		}
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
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
		background: var(--warn-soft);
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
