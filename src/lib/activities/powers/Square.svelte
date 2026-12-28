<script lang="ts">
	/** b rows of b dots: the square that gives b² its name. */
	let { b }: { b: number } = $props();
</script>

<figure class="square">
	<svg viewBox="0 0 {b * 10} {b * 10}" aria-hidden="true">
		{#each Array.from({ length: b * b }, (_, i) => i) as i (i)}
			<circle cx={5 + (i % b) * 10} cy={5 + Math.floor(i / b) * 10} r="3.6" />
		{/each}
	</svg>
	<figcaption>{b} filas de {b}: {b} × {b}</figcaption>
</figure>

<style>
	.square {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		margin: 0;
	}
	svg {
		display: block;
		width: min(16rem, 70cqi, 60cqb);
		height: auto;
	}
	circle {
		fill: var(--warn);
		stroke: var(--ink);
		stroke-width: 1;
	}
	figcaption {
		font-family: var(--digits);
		font-weight: 700;
		font-size: clamp(1rem, 4cqi, 1.4rem);
	}
</style>
