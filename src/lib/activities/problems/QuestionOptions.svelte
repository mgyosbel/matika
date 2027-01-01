<script lang="ts">
	/** Questions to pick one of, as radio buttons: the picked one filled and outlined, the right one dashed on reveal. */
	let {
		options,
		label,
		right,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { options: string[]; label: string; right: number; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();
</script>

<div class="options" role="radiogroup" aria-label={label}>
	{#each options as q, i (i)}
		<button
			class={['btn pick', { picked: answer === i, right: reveal && right === i }]}
			role="radio"
			aria-checked={answer === i}
			disabled={locked}
			onclick={() => (answer = i)}
		>
			{q}
		</button>
	{/each}
</div>

<style>
	.options {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		flex: 1 1 18rem;
		max-width: 30rem;
	}
	.pick {
		min-height: 44px;
		font-size: clamp(1rem, 4cqi, 1.25rem);
		text-align: left;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
	}
	.right {
		outline: 3px dashed var(--ink);
	}
	@media (max-height: 500px) {
		.options {
			gap: 0.4rem;
		}
		.pick {
			font-size: 1rem;
			padding-block: 0.2rem;
		}
	}
</style>
