<script lang="ts">
	import { rectanglesOf } from '$lib/math/divisibility';

	/** Every rectangle n squares make, rows × columns, each labelled: one per pair of divisors. */
	let { n }: { n: number } = $props();

	const rects = $derived(rectanglesOf(n));
</script>

<div class="rects" style:--n={n}>
	{#each rects as [a, b] (a)}
		<figure>
			<svg viewBox="0 0 {b * 10 + 2} {a * 10 + 2}" style:width="calc({b} * var(--u))" aria-hidden="true">
				{#each Array.from({ length: a * b }, (_, i) => i) as i (i)}
					<rect x={1 + (i % b) * 10} y={1 + Math.floor(i / b) * 10} width="10" height="10" />
				{/each}
			</svg>
			<figcaption>{a} × {b}</figcaption>
		</figure>
	{/each}
</div>

<style>
	.rects {
		--u: min(1.6rem, 90cqi / var(--n), 6cqb);
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: center;
		gap: 0.6rem 1.2rem;
		max-width: 100%;
	}
	figure {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
		margin: 0;
	}
	svg {
		display: block;
	}
	rect {
		fill: #ffe27a;
		stroke: var(--ink);
		stroke-width: 1;
	}
	figcaption {
		font-family: var(--digits);
		font-weight: 700;
		font-size: clamp(1rem, 4cqi, 1.3rem);
	}
</style>
