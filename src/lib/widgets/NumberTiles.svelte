<script lang="ts">
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { signed } from '$lib/math/format';

	/** A row of number tiles, one of them a "?" hole (null); `hop` labels each jump between tiles (+5, −1). */
	let { items, hop }: { items: (number | null)[]; hop?: number } = $props();

	const T = 76;
	const tile = (i: number, hole: boolean) =>
		sketchRect(3, 3, T - 6, T - 6, {
			seed: i * 11 + 2,
			stroke: hole ? 'var(--warn)' : 'var(--ink)',
			strokeWidth: 2.5,
			fill: hole ? 'var(--warn-soft)' : '#fff',
			fillStyle: 'solid'
		});
</script>

<div class="tiles" style:--n={items.length}>
	{#each items as n, i (i)}
		{#if i > 0}
			<span class="gap">
				{#if hop}<span class="hop">{signed(hop)}</span>↷{:else},{/if}
			</span>
		{/if}
		<span class="tile">
			<svg viewBox="0 0 {T} {T}"><Sketch paths={tile(i, n === null)} /></svg>
			<span class="num">
				{#if n === null}<span class="q">?</span>{:else if n === 100}<span class="h">1</span><span class="t">0</span><span class="u">
						0
					</span>{:else}{#if n >= 10}<span class="t">{Math.floor(n / 10)}</span>{/if}<span class="u">{n % 10}</span>{/if}
			</span>
		</span>
	{/each}
</div>

<style>
	/* Tiles shrink (never below 44px) so a row of five fits a phone. */
	.tiles {
		--t: clamp(44px, (100cqi - (var(--n) - 1) * 2rem) / var(--n), 76px);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: flex-end;
		gap: 4px;
	}
	.tile {
		position: relative;
		width: var(--t);
		height: var(--t);
	}
	.tile svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.num {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: var(--digits);
		font-size: calc(var(--t) * 0.64);
		font-weight: 700;
	}
	.gap {
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: calc(var(--t) * 0.46);
		color: var(--pencil);
		padding-bottom: calc(var(--t) * 0.35);
		min-width: 1rem;
	}
	.hop {
		font-family: var(--digits);
		font-size: max(0.75rem, calc(var(--t) * 0.32));
		color: var(--good);
		font-weight: 700;
	}
	.q {
		color: var(--warn);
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
