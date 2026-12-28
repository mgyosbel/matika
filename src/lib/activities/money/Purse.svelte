<script lang="ts">
	import Piece from './Piece.svelte';

	/** A handful of coins and notes, wrapped onto rows. */
	let { values, label = 'dinero' }: { values: readonly number[]; label?: string } = $props();
</script>

<div class="purse" role="group" aria-label={label}>
	{#each values as v, i (i)}
		<Piece value={v} />
	{/each}
</div>

<style>
	.purse {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		max-width: 100%;
	}
</style>
