<script lang="ts">
	import { checkedFact, checkFact, factText, familyFacts, familyTotal, inverseOpSign } from '$lib/math/inverse';
	import type { InverseDemo } from './activity';
	import FamilyTriangle from './FamilyTriangle.svelte';
	import LinkedBars from './LinkedBars.svelte';

	let { widget: w }: { widget: InverseDemo; ondone: () => void } = $props();

	const total = $derived(familyTotal(w.family, w.a, w.b));
	const facts = $derived(familyFacts(w.family, w.a, w.b));
</script>

<div class="demo">
	<div class="visuals">
		{#if w.mode === 'bars' && w.family === 'addsub'}
			<LinkedBars a={w.a} b={w.b} seed={total + w.a} />
		{:else}
			<FamilyTriangle family={w.family} top={total} left={w.a} right={w.b} seed={total + w.a} />
		{/if}
	</div>

	<div class="facts">
		{#if w.mode === 'check'}
			<p class="fact main">{factText(checkedFact(w))}</p>
			<p class="fact check">Prueba: {factText(checkFact(w))}</p>
		{:else if w.mode === 'missing' && w.missing}
			<p class="fact main">
				{w.missing.left ?? '?'}
				{inverseOpSign(w.missing.op)}
				{w.missing.right ?? '?'} = {w.missing.result}
			</p>
			<p class="fact check">
				{factText(checkedFact(w))} · {factText(checkFact(w))}
			</p>
		{:else}
			<div class="grid">
				{#each facts as f (factText(f))}
					<span class="pill">{factText(f)}</span>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.demo {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem 1.5rem;
		width: 100%;
	}
	.visuals {
		display: flex;
		justify-content: center;
		align-items: center;
		flex: 1 1 13rem;
		min-width: 0;
	}
	.facts {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 1 1 16rem;
		min-width: 0;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		width: 100%;
		max-width: 26rem;
	}
	.pill {
		font-family: var(--digits);
		font-size: clamp(0.95rem, 3.4cqi, 1.25rem);
		font-weight: 700;
		text-align: center;
		padding: 0.35rem 0.45rem;
		border: 2px solid var(--ink);
		border-radius: 10px;
		background: #fff;
		white-space: nowrap;
	}
	.fact {
		margin: 0;
		font-family: var(--digits);
		font-weight: 700;
		text-align: center;
	}
	.main {
		font-size: clamp(1.3rem, 5.5cqi, 2rem);
	}
	.check {
		font-size: clamp(1.05rem, 4.2cqi, 1.45rem);
		color: var(--pencil);
	}
	@media (max-height: 500px) {
		.demo {
			flex-wrap: nowrap;
			gap: 0.5rem 0.85rem;
		}
		.visuals {
			flex: 0 1 11rem;
		}
		.facts {
			flex: 1 1 14rem;
		}
		.grid {
			gap: 0.35rem;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			max-width: 19rem;
		}
		.pill {
			font-size: 0.88rem;
			padding: 0.25rem 0.3rem;
		}
		.main {
			font-size: 1.25rem;
		}
		.check {
			font-size: 1rem;
		}
	}
</style>
