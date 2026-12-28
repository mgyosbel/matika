<script lang="ts">
	import { tallyGroups } from '$lib/math/data';

	/**
	 * Tally marks in groups of 5, Spain style: four upright marks and a fifth crossing them.
	 * Each group can wrap to the next line; `labels` writes the running count under each full group.
	 */
	let { count, labels = false, size = 3 }: { count: number; labels?: boolean; size?: number } = $props();

	const groups = $derived.by(() => {
		const { fives, loose } = tallyGroups(count);
		return [...Array(fives).fill(5), ...(loose ? [loose] : [])] as number[];
	});
</script>

<span class="tally" style:--h="{size}rem" role="img" aria-label="{count} {count === 1 ? 'palote' : 'palotes'}">
	{#each groups as n, g (g)}
		<span class="group">
			<svg viewBox="0 0 {n === 5 ? 48 : n * 10 + 4} 44" style:width="calc(var(--h) * {(n === 5 ? 48 : n * 10 + 4) / 44})">
				{#each Array(Math.min(n, 4)) as _, i (i)}
					<line x1={6 + i * 10} y1="4" x2={6 + i * 10} y2="40" />
				{/each}
				{#if n === 5}
					<line class="cross" x1="1" y1="34" x2="45" y2="10" />
				{/if}
			</svg>
			{#if labels && n === 5}<span class="label">{5 * (g + 1)}</span>{/if}
		</span>
	{/each}
</span>

<style>
	.tally {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 0.25rem calc(var(--h) * 0.3);
	}
	.group {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
	}
	svg {
		height: var(--h);
		display: block;
	}
	line {
		stroke: var(--ink, #222);
		stroke-width: 4;
		stroke-linecap: round;
	}
	.label {
		font-family: var(--digits);
		font-size: 1.1rem;
		font-weight: 700;
		color: var(--warn);
	}
</style>
