<script lang="ts">
	/** Pick every number that fits: toggle buttons, each picked one shown by a ✓ and a thick outline, not by colour alone. */
	let { options, answer = $bindable(null), locked = false }: { options: number[]; answer?: number[] | null; locked?: boolean } = $props();

	const picked = (o: number) => !!answer?.includes(o);

	function toggle(o: number) {
		const now = answer ?? [];
		answer = picked(o) ? now.filter((x) => x !== o) : [...now, o].sort((a, b) => a - b);
	}
</script>

<div class="picker" role="group" aria-label="Elige todos los que sirvan">
	{#each options as o (o)}
		<button class={['btn pick', { picked: picked(o) }]} aria-pressed={picked(o)} disabled={locked} onclick={() => toggle(o)}>
			{o}{#if picked(o)}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
		</button>
	{/each}
</div>

<style>
	.picker {
		display: grid;
		grid-template-columns: repeat(3, minmax(64px, 1fr));
		gap: 0.8rem;
		flex: 0 0 auto;
		width: min(100%, 20rem);
	}
	.pick {
		position: relative;
		font-family: var(--digits);
		font-size: clamp(1.3rem, 5cqi, 1.8rem);
		font-weight: 700;
		min-height: 56px;
		min-width: 0;
		padding: 0.2rem;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.tick {
		position: absolute;
		top: -0.7rem;
		right: -0.7rem;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-family: var(--body, inherit);
		font-size: 1rem;
		line-height: 1;
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.picker {
			grid-template-columns: repeat(4, minmax(56px, 1fr));
			flex-basis: 100%;
			width: 100%;
			gap: 0.6rem;
		}
	}
	@media (max-height: 500px) {
		.picker {
			grid-template-columns: repeat(5, minmax(52px, 1fr));
			gap: 0.5rem;
			flex: 0 0 auto;
			width: min(100%, 19rem);
		}
		.pick {
			min-height: 46px;
			font-size: 1.3rem;
		}
	}
</style>
