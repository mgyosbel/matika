<script lang="ts">
	import { digitsOf, digitSum } from '$lib/math/divisibility';

	/** A number with the digits its rule by d looks at: the last one boxed (2, 5, 10), or all of them summed (3). */
	let { n, d }: { n: number; d: 2 | 3 | 5 | 10 } = $props();

	const digits = $derived(digitsOf(n));
</script>

<div class="rule">
	<p class="number">
		{#each digits as g, i (i)}<span class={{ look: d === 3 || i === digits.length - 1 }}>{g}</span>{/each}
	</p>
	<p class="how">
		{#if d === 3}{digits.join(' + ')} = {digitSum(n)}{:else}Última cifra: {n % 10}{/if}
	</p>
</div>

<style>
	.rule {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	p {
		margin: 0;
		font-family: var(--digits);
		font-weight: 700;
	}
	.number {
		display: flex;
		gap: 0.2em;
		font-size: clamp(2rem, min(12cqi, 20cqb), 4rem);
	}
	.number span {
		padding: 0 0.15em;
		border: 3px solid transparent;
		border-radius: 8px;
	}
	.number .look {
		border-color: var(--ink);
		background: #ffe27a;
	}
	.how {
		font-size: clamp(1.2rem, 5cqi, 1.8rem);
	}
</style>
