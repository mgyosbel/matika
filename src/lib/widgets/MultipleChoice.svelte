<script lang="ts">
	/** A shared answer Widget: pick one of a few numeric options. */
	let {
		options,
		answer = $bindable(null),
		locked = false
	}: { options: { label: string; value: number }[]; answer?: number | null; locked?: boolean } = $props();
</script>

<div class="choices" role="radiogroup">
	{#each options as o (o.value)}
		<button
			class="btn choice"
			class:picked={answer === o.value}
			role="radio"
			aria-checked={answer === o.value}
			disabled={locked}
			onclick={() => (answer = o.value)}>{o.label}</button
		>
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
</style>
