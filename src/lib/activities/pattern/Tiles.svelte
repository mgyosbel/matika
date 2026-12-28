<script lang="ts">
	import type { Colour, Tile } from '$lib/math/patterns';
	import Shape from '$lib/widgets/Shape.svelte';

	/** A row of shape tiles, one of them a "?" hole (null). `group` leaves a gap after every repeat of that many tiles. */
	let { tiles, group, size = 5 }: { tiles: (Tile | null)[]; group?: number; size?: number } = $props();

	const FILL: Record<Colour, string> = { rojo: '#e0524f', azul: '#3d7fe0', amarillo: '#f2c230', verde: '#3fae5a' };
</script>

<div class="row" style:--n={tiles.length} style:--max="{size}rem">
	{#each tiles as t, i (i)}
		<span class={['tile', { hole: !t, cut: group && i > 0 && i % group === 0 }]}>
			{#if t}
				<Shape shape={{ kind: t.shape, w: 0.85, h: 0.85, rot: 0 }} seed={i + 2} fill={FILL[t.colour]} size="100%" />
			{:else}
				<span class="q">?</span>
			{/if}
		</span>
	{/each}
</div>

<style>
	.row {
		--t: clamp(44px, (100cqi - var(--n) * 0.3rem) / var(--n), var(--max));
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.25rem;
	}
	.tile {
		width: var(--t);
		height: var(--t);
		display: grid;
		place-items: center;
	}
	.cut {
		margin-left: 1rem;
	}
	.hole {
		border: 3px dashed var(--warn);
		border-radius: 0.5rem;
		background: #fff6d6;
		box-sizing: border-box;
	}
	.q {
		color: var(--warn);
		font-size: calc(var(--t) * 0.6);
		font-weight: 700;
	}
</style>
