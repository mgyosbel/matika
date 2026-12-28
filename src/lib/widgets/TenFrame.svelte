<script lang="ts">
	import type { Thing } from '$lib/math/counting';
	import { sketchCircle, sketchLine, sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';

	/**
	 * One ten-frame (two rows of five) holding a blue objects then b orange ones; the rest stay empty.
	 * The last `crossed` objects are crossed out (taken away). With `counter`, tapping objects that are not
	 * crossed out marks them and says the running count. Scales to its container.
	 */
	let {
		a,
		b,
		thing = 'canica',
		crossed = 0,
		counter = false,
		locked = false,
		ondone = () => {}
	}: { a: number; b: number; thing?: Thing; crossed?: number; counter?: boolean; locked?: boolean; ondone?: () => void } = $props();

	const C = 100;
	const W = C * 5 + 8;
	const H = C * 2 + 8;
	const COLOUR = ['#7fb3f0', '#f7a86b'];

	let marked: boolean[] = $state([]);
	const total = $derived(marked.filter(Boolean).length);

	const frame = [
		...sketchRect(4, 4, C * 5, C * 2, { seed: 3, stroke: 'var(--ink)', strokeWidth: 2.5 }),
		...sketchLine(4, C + 4, C * 5 + 4, C + 4, { seed: 5, stroke: 'var(--grid)', strokeWidth: 1.5 }),
		...[1, 2, 3, 4].flatMap((k) => sketchLine(4 + k * C, 4, 4 + k * C, C * 2 + 4, { seed: 7 + k, stroke: 'var(--grid)', strokeWidth: 1.5 }))
	];
	const object = (i: number) => {
		const fill = COLOUR[i < a ? 0 : 1];
		return thing === 'canica'
			? sketchCircle(C / 2, C / 2, C - 26, { seed: i + 1, stroke: 'var(--ink)', fill, fillStyle: 'solid' })
			: sketchRect(20, 12, C - 40, C - 24, { seed: i + 1, stroke: 'var(--ink)', fill, fillStyle: 'solid' });
	};
	const tick = (i: number) => [
		...sketchLine(24, C / 2, C / 2 - 4, C - 24, { seed: i + 5, stroke: 'var(--good)', strokeWidth: 6 }),
		...sketchLine(C / 2 - 4, C - 24, C - 20, 20, { seed: i + 6, stroke: 'var(--good)', strokeWidth: 6 })
	];
	const cross = (i: number) => [
		...sketchLine(14, 14, C - 14, C - 14, { seed: i + 8, stroke: 'var(--warn)', strokeWidth: 7 }),
		...sketchLine(C - 14, 14, 14, C - 14, { seed: i + 9, stroke: 'var(--warn)', strokeWidth: 7 })
	];
	const isCrossed = (i: number) => i >= a + b - crossed;
	const at = (i: number) => `translate(${4 + (i % 5) * C} ${4 + Math.floor(i / 5) * C})`;

	function tap(i: number) {
		if (!counter || locked || marked[i] || isCrossed(i)) return;
		marked[i] = true;
		speak(String(total));
		if (total === a + b - crossed) ondone();
	}
</script>

{#snippet cell(i: number)}
	<rect width={C} height={C} fill="transparent" />
	<Sketch paths={object(i)} />
	{#if marked[i]}<Sketch paths={tick(i)} />{/if}
	{#if isCrossed(i)}<Sketch paths={cross(i)} />{/if}
{/snippet}

<div class="ten-frame">
	<svg viewBox="0 0 {W} {H}" role="img" aria-label={crossed ? `${a + b}, ${crossed} tachados` : `${a} y ${b}`}>
		<Sketch paths={frame} />
		{#each Array.from({ length: a + b }, (_, i) => i) as i (i)}
			{#if counter}
				<g
					transform={at(i)}
					class={{ tap: !locked && !isCrossed(i) }}
					role="button"
					tabindex="0"
					aria-label={thing}
					onclick={() => tap(i)}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && tap(i)}
				>
					{@render cell(i)}
				</g>
			{:else}
				<g transform={at(i)}>{@render cell(i)}</g>
			{/if}
		{/each}
	</svg>
	{#if counter}
		<p class="counter">Llevas <b>{total}</b></p>
	{/if}
</div>

<style>
	.ten-frame {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: min(100%, 26rem);
	}
	/* Short landscape phones: the height limits the frame too. */
	@media (max-height: 500px) {
		.ten-frame {
			width: min(100%, 26rem, 70vh);
		}
	}
	svg {
		width: 100%;
		height: auto;
	}
	.tap {
		cursor: pointer;
	}
	.counter {
		margin: 0;
		font-size: 1.4rem;
	}
	.counter b {
		font-family: var(--digits);
		font-size: 1.8rem;
	}
</style>
