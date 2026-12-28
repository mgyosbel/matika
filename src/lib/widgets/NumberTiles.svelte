<script lang="ts">
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/** A row of number tiles, one of them a "?" hole (null); `hop` labels each jump between tiles (+5). */
	let { items, hop }: { items: (number | null)[]; hop?: number } = $props();

	const T = 76;
	const tile = (i: number, hole: boolean) =>
		sketchRect(3, 3, T - 6, T - 6, {
			seed: i * 11 + 2,
			stroke: hole ? 'var(--warn)' : 'var(--ink)',
			strokeWidth: 2.5,
			fill: hole ? '#fff6d6' : '#fff',
			fillStyle: 'solid'
		});
</script>

<div class="tiles">
	{#each items as n, i (i)}
		{#if i > 0}
			<span class="gap">{#if hop}<span class="hop">+{hop}</span>↷{:else},{/if}</span>
		{/if}
		<span class="tile">
			<svg width={T} height={T}><Sketch paths={tile(i, n === null)} /></svg>
			<span class="num">
				{#if n === null}<span class="q">?</span>{:else if n === 100}<span class="h">1</span><span class="t">0</span><span class="u">0</span>{:else}{#if n >= 10}<span class="t">{Math.floor(n / 10)}</span>{/if}<span class="u">{n % 10}</span>{/if}
			</span>
		</span>
	{/each}
</div>

<style>
	.tiles {
		display: flex;
		align-items: flex-end;
		gap: 4px;
	}
	.tile {
		position: relative;
		width: 76px;
		height: 76px;
	}
	.tile svg {
		position: absolute;
		inset: 0;
	}
	.num {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: var(--digits);
		font-size: 2.2rem;
		font-weight: 700;
	}
	.gap {
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: 1.6rem;
		color: var(--pencil);
		padding-bottom: 1.2rem;
		min-width: 1rem;
	}
	.hop {
		font-family: var(--digits);
		font-size: 1.1rem;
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
