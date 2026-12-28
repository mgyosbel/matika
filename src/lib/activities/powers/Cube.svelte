<script lang="ts">
	/** b³ as b layers side by side, each b rows of b cubes. */
	let { b }: { b: number } = $props();
</script>

<figure class="cube">
	<div class="layers" style:--b={b}>
		{#each Array.from({ length: b }, (_, l) => l) as l (l)}
			<svg viewBox="0 0 {b * 10 + 2} {b * 10 + 2}" aria-hidden="true">
				{#each Array.from({ length: b * b }, (_, i) => i) as i (i)}
					<rect x={1 + (i % b) * 10} y={1 + Math.floor(i / b) * 10} width="10" height="10" />
				{/each}
			</svg>
		{/each}
	</div>
	<figcaption>{b} capas de {b} × {b}: {b} × {b} × {b}</figcaption>
</figure>

<style>
	.cube {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		margin: 0;
		max-width: 100%;
	}
	.layers {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
	}
	svg {
		display: block;
		width: min(9rem, 80cqi / var(--b), 45cqb);
		height: auto;
	}
	rect {
		fill: var(--units);
		fill-opacity: 0.35;
		stroke: var(--ink);
		stroke-width: 1;
	}
	figcaption {
		font-family: var(--digits);
		font-weight: 700;
		font-size: clamp(1rem, 4cqi, 1.4rem);
	}
</style>
