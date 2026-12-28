<script lang="ts">
	import { sketchCircle, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/** n canicas, loose or joined in pairs (two by two, stacked); the one left over, if any, stands apart. */
	let { n, paired = true }: { n: number; paired?: boolean } = $props();

	const C = 40;
	const pairs = $derived(Math.floor(n / 2));
	const ball = (i: number) => sketchCircle(C / 2, C / 2, C - 10, { seed: i + 1, stroke: 'var(--ink)', fill: '#7fb3f0', fillStyle: 'solid' });
	const loop = (i: number) => sketchRect(2, 2, C, C * 2, { seed: i + 50, stroke: 'var(--good)', strokeWidth: 2.5 });
	const alone = sketchRect(2, 2, C, C, { seed: 99, stroke: 'var(--warn)', strokeWidth: 2.5, strokeLineDash: [6, 5] });
</script>

{#if paired}
	<div class="pairs">
		{#each Array.from({ length: pairs }, (_, i) => i) as i (i)}
			<svg width={C + 4} height={C * 2 + 4}>
				<Sketch paths={loop(i)} />
				<g transform="translate(2 2)"><Sketch paths={ball(2 * i)} /></g>
				<g transform="translate(2 {C + 2})"><Sketch paths={ball(2 * i + 1)} /></g>
			</svg>
		{/each}
		{#if n % 2}
			<svg class="odd" width={C + 4} height={C + 4}>
				<Sketch paths={alone} />
				<g transform="translate(2 2)"><Sketch paths={ball(n)} /></g>
			</svg>
		{/if}
	</div>
{:else}
	<div class="loose">
		{#each Array.from({ length: n }, (_, i) => i) as i (i)}
			<svg width={C} height={C}><Sketch paths={ball(i * 7)} /></svg>
		{/each}
	</div>
{/if}

<style>
	.pairs {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		max-width: min(560px, 100%);
		align-items: flex-start;
	}
	.odd {
		margin-left: 14px;
	}
	.loose {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		max-width: min(480px, 100%);
	}
</style>
