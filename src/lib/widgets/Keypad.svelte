<script lang="ts">
	let { onkey }: { onkey: (k: string) => void } = $props();
	const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'];
</script>

<div class="pad">
	{#each keys as k (k)}
		<button class="btn key" onclick={() => onkey(k)} aria-label={k === '⌫' ? 'borrar' : k}>{k}</button>
	{/each}
</div>

<style>
	.pad {
		display: grid;
		grid-template-columns: repeat(3, 64px);
		gap: 10px;
	}
	.key {
		font-family: var(--digits);
		font-size: 1.6rem;
		padding: 0.2rem 0;
	}
</style>
