<script lang="ts">
	import { multiplesOf } from '$lib/math/divisibility';

	/** The table of n as a row of its multiples up to `upto`, each with its product; `mark` is boxed. */
	let { n, upto, mark }: { n: number; upto: number; mark?: number } = $props();

	const ms = $derived(multiplesOf(n, upto));
</script>

<ol class="multiples" aria-label="Múltiplos de {n}">
	{#each ms as m, i (m)}
		<li class={{ mark: m === mark }}><span class="m">{m}</span><span class="by">{i + 1} × {n}</span></li>
	{/each}
</ol>

<style>
	.multiples {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem;
		margin: 0;
		padding: 0;
		list-style: none;
		max-width: 40rem;
	}
	li {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 2.8em;
		padding: 0.15em 0.3em;
		border: 2px solid var(--pencil);
		border-radius: 8px;
		background: #fff;
		font-family: var(--digits);
	}
	.m {
		font-size: clamp(1rem, min(4.5cqi, 7cqb), 1.6rem);
		font-weight: 700;
	}
	.by {
		font-size: clamp(0.65rem, min(2.5cqi, 4cqb), 0.9rem);
	}
	.mark {
		border: 4px solid var(--ink);
		background: #ffe27a;
		text-decoration: underline;
	}
</style>
