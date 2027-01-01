<script lang="ts">
	/** A shared answer Widget: pick one of a few numeric options. */
	let {
		options,
		answer = $bindable(null),
		locked = false,
		tick = true
	}: { options: { label: string; value: number }[]; answer?: number | null; locked?: boolean; tick?: boolean } = $props();
</script>

<div class="choices" role="radiogroup">
	{#each options as o (o.value)}
		<button
			class="btn choice"
			class:picked={answer === o.value}
			class:ticked={tick && answer === o.value}
			role="radio"
			aria-checked={answer === o.value}
			disabled={locked}
			onclick={() => (answer = o.value)}
		>
			{o.label}{#if tick && answer === o.value}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
		</button>
	{/each}
</div>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		justify-content: center;
	}
	.choice {
		font-family: var(--digits);
		font-size: 2rem;
		min-width: 4em;
	}
	.picked {
		background: #ffe27a;
	}
	/* With `tick`, the picked option is not shown by colour alone: a thicker border and a ✓ badge. */
	.ticked {
		position: relative;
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
</style>
