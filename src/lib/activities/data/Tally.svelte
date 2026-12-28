<script lang="ts">
	import { tallyGroups } from '$lib/math/data';
	import { sketchLine } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Tally marks drawn by hand in groups of 5, Spain style: four upright marks and a fifth crossing them.
	 * Each group can wrap to the next line; `labels` writes the running count under each full group.
	 */
	let { count, labels = false, size = 3 }: { count: number; labels?: boolean; size?: number } = $props();

	const GROUP = 5;
	/** Drawing units (viewBox): the space between marks, the box height and the margin round the marks. */
	const GAP = 10;
	const HEIGHT = 44;
	const MARGIN = 4;
	/** How far the crossing mark's ends stay from the top and bottom. */
	const CROSS_INSET = 10;
	const UPRIGHT = GROUP - 1;
	const widthOf = (marks: number) => (marks === GROUP ? (UPRIGHT - 1) * GAP + 2 * MARGIN : (marks - 1) * GAP + 2 * MARGIN);

	const groups = $derived.by(() => {
		const { fives, loose } = tallyGroups(count);
		return [...Array(fives).fill(GROUP), ...(loose ? [loose] : [])] as number[];
	});

	function draw(marks: number, g: number) {
		const opts = { seed: g * GROUP + 1, stroke: 'var(--ink)', strokeWidth: 4 };
		const lines = Array.from({ length: Math.min(marks, UPRIGHT) }, (_, i) =>
			sketchLine(MARGIN + i * GAP, MARGIN, MARGIN + i * GAP, HEIGHT - MARGIN, { ...opts, seed: opts.seed + i })
		).flat();
		if (marks === GROUP) lines.push(...sketchLine(0, HEIGHT - CROSS_INSET, widthOf(GROUP), CROSS_INSET, { ...opts, seed: opts.seed + UPRIGHT }));
		return lines;
	}
</script>

<span class="tally" style:--h="{size}rem" role="img" aria-label="{count} {count === 1 ? 'palote' : 'palotes'}">
	{#each groups as marks, g (g)}
		<span class="group">
			<svg viewBox="0 0 {widthOf(marks)} {HEIGHT}" style:width="calc(var(--h) * {widthOf(marks) / HEIGHT})">
				<Sketch paths={draw(marks, g)} />
			</svg>
			{#if labels && marks === GROUP}<span class="label">{GROUP * (g + 1)}</span>{/if}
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
		overflow: visible;
	}
	.label {
		font-family: var(--digits);
		font-size: 1.1rem;
		font-weight: 700;
		color: var(--warn);
	}
</style>
