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
		padding: 0;
		/* Shorter keys on narrow phones (never below 48px), so the Keypad and Comprobar fit. */
		height: clamp(48px, 13cqi, 64px);
	}
	/* Short landscape phones: the Lesson puts its button in a side column, so the Widget is tall
	   enough for four rows of three 44 px keys beside the picture. */
	@media (max-height: 500px) {
		.pad {
			grid-template-columns: repeat(3, 44px);
			gap: 5px;
		}
		.key {
			height: 44px;
			font-size: 1.4rem;
		}
	}
</style>
