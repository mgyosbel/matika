<script lang="ts">
	import { readPower } from '$lib/math/powers';
	import { chainText, factorsText } from './activity';
	import Power from './Power.svelte';

	/** bᵉ, its reading, its factors and the factors multiplied two at a time. */
	let { b, e }: { b: number; e: number } = $props();

	const steps = $derived(chainText(b, e).split(', '));
</script>

<div class="expand">
	<p class="line"><Power {b} {e} /> = {factorsText(b, e)}</p>
	<p class="read">Se lee «{readPower(b, e)}»</p>
	<ol class="steps">
		{#each steps as s (s)}<li>{s}</li>{/each}
	</ol>
</div>

<style>
	.expand {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		font-family: var(--digits);
		font-weight: 700;
	}
	p {
		margin: 0;
	}
	.line {
		font-size: clamp(1.6rem, min(8cqi, 14cqb), 2.6rem);
	}
	.read {
		font-family: inherit;
		font-size: clamp(1rem, 4cqi, 1.3rem);
		font-style: italic;
		font-weight: 400;
	}
	.steps {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.3rem 1.2rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: clamp(1.1rem, min(5cqi, 9cqb), 1.6rem);
	}
</style>
