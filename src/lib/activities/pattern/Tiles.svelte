<script lang="ts">
	import type { Colour, Tile } from '$lib/math/patterns';
	import Shape from '$lib/widgets/Shape.svelte';

	/**
	 * A row of shape tiles, one of them a "?" hole (null). With `group`, the row only wraps between
	 * repeats of that many tiles, never inside one; `cut` also leaves a visible gap between repeats.
	 */
	let { tiles, group = 1, cut = false, size = 5 }: { tiles: (Tile | null)[]; group?: number; cut?: boolean; size?: number } = $props();

	/** Saturated, solid colours; the amber is deep enough to stand out from the paper. */
	const FILL: Record<Colour, string> = { rojo: '#d62828', azul: '#1f5fd6', amarillo: '#f5b301', verde: '#2e9e48', blanco: '#ffffff' };

	const chunks = $derived(
		Array.from({ length: Math.ceil(tiles.length / group) }, (_, c) => tiles.slice(c * group, (c + 1) * group).map((t, i) => ({ t, i: c * group + i })))
	);
</script>

<div class={['row', { cut }]} style:--n={tiles.length} style:--max="{size}rem">
	{#each chunks as chunk, c (c)}
		<span class="chunk">
			{#each chunk as { t, i } (i)}
				<span class={['tile', { hole: !t }]}>
					{#if t}
						<Shape shape={{ kind: t.shape, w: 0.85, h: 0.85, rot: 0 }} seed={i + 2} fill={FILL[t.colour]} solid size="100%" />
					{:else}
						<span class="q">?</span>
					{/if}
				</span>
			{/each}
		</span>
	{/each}
</div>

<style>
	.row {
		--gap: 0.25rem;
		--t: clamp(44px, (100cqi - var(--n) * 0.3rem) / var(--n), var(--max));
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.5rem var(--gap);
	}
	.row.cut {
		--gap: 1rem;
	}
	.chunk {
		display: flex;
		gap: 0.25rem;
	}
	.tile {
		width: var(--t);
		height: var(--t);
		display: grid;
		place-items: center;
	}
	.hole {
		border: 3px dashed var(--warn);
		border-radius: 0.5rem;
		background: var(--warn-soft);
		box-sizing: border-box;
	}
	.q {
		color: var(--warn);
		font-size: calc(var(--t) * 0.6);
		font-weight: 700;
	}
</style>
