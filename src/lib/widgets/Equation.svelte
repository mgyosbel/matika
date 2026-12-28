<script lang="ts">
	import type { Snippet } from 'svelte';

	/** An addition written with the signs (3 + 5 = ?); `known` is a smaller, pencil-coloured one already solved. */
	let { known = false, children }: { known?: boolean; children: Snippet } = $props();
</script>

<p class={['sum', { known }]}>{@render children()}</p>

<style>
	.sum {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(2rem, 10cqi, 3.2rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.known {
		color: var(--pencil);
		font-size: clamp(1.6rem, 7cqi, 2.2rem);
	}
	/* Short landscape phones: smaller, so the picture and the sum fit the height. */
	@media (max-height: 500px) {
		.sum {
			font-size: clamp(1.6rem, 10cqi, 2.2rem);
		}
		.known {
			font-size: 1.4rem;
		}
	}
	.sum :global(.q) {
		color: var(--warn);
	}
</style>
