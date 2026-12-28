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
		/* Shrinks with the stage's height (cqh), never below 48 px. */
		--k: clamp(48px, 11cqh, 64px);
		display: grid;
		grid-template-columns: repeat(3, var(--k));
		gap: clamp(8px, 1.5cqh, 10px);
	}
	.key {
		height: var(--k);
		font-family: var(--digits);
		font-size: min(1.6rem, calc(var(--k) * 0.55));
		padding: 0;
	}
	/* A narrow stage (a phone upright): three rows of keys instead of four, leaving room for the picture. */
	@container (max-width: 500px) {
		.pad {
			--k: clamp(48px, min(11cqh, 13cqi), 64px);
			grid-template-columns: repeat(4, var(--k));
		}
	}
	/* A short stage (a phone on its side): two rows of keys instead of four. */
	@container (max-height: 320px) {
		.pad {
			grid-template-columns: repeat(6, var(--k));
			gap: 6px;
		}
	}
</style>
