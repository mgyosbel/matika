<script lang="ts">
	import { formatNumber } from '$lib/math/format';
	import { powerOf, readPower } from '$lib/math/powers';
	import Power from './Power.svelte';

	/** bᵉ, its reading, its factors and the factors multiplied two at a time. */
	let { b, e }: { b: number; e: number } = $props();

	const steps = $derived(Array.from({ length: e - 1 }, (_, i) => [powerOf(b, i + 1), powerOf(b, i + 2)]));
</script>

<div class="expand">
	<p class="line"><Power {b} {e} /> = {Array.from({ length: e }, () => b).join(' × ')}</p>
	<p class="read">Se lee «{readPower(b, e)}»</p>
	<ol class="steps">
		{#each steps as [x, y] (y)}<li>{formatNumber(x)} × {b} = {formatNumber(y)}</li>{/each}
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
