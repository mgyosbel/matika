<script lang="ts">
	let { onkey }: { onkey: (k: string) => void } = $props();
	const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'];
</script>

<div class="pad">
	{#each keys as k (k)}
		<button class={['btn', 'key', { erase: k === '⌫' }]} onclick={() => onkey(k)} aria-label={k === '⌫' ? 'borrar' : k}>{k}</button>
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
		/* Kalam's text box is taller than a 48 px key; its empty overflow made the stage scroll. */
		overflow: clip;
		/* Shorter keys on narrow phones (48 px at least; short landscape phones use 44 px, below). */
		height: clamp(48px, 13cqi, 64px);
	}
	/* Phones held upright: three rows of four keys (⌫ last), one row shorter. */
	@media (orientation: portrait) and (max-width: 600px) {
		.pad {
			grid-template-columns: repeat(4, clamp(48px, 15cqi, 64px));
			gap: 8px;
		}
		.erase {
			order: 1;
		}
	}
	/* Short landscape phones: four rows of three 44 px keys beside the picture (the Lesson's
	   button sits in a side column, so the Widget gets the full height). */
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
