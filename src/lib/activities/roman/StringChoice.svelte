<script lang="ts">
	import type { RomanOption } from '$lib/math/roman';

	/** Colour-blind-safe radio button group for string answers (thick border, bold, and ✓ badge when picked). */
	let {
		options,
		answer = $bindable(null),
		locked = false,
		serif = false,
		ariaLabel = 'Opciones',
		correctValue
	}: {
		options: RomanOption[];
		answer?: string | null;
		locked?: boolean;
		serif?: boolean;
		ariaLabel?: string;
		correctValue?: string;
	} = $props();
</script>

<div class="choices" role="radiogroup" aria-label={ariaLabel}>
	{#each options as o (o.value)}
		<button
			class={['btn choice', { picked: answer === o.value, serif, right: correctValue === o.value }]}
			role="radio"
			aria-checked={answer === o.value}
			disabled={locked}
			onclick={() => (answer = o.value)}
		>
			{o.label}{#if answer === o.value || correctValue === o.value}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
		</button>
	{/each}
</div>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: clamp(0.45rem, 1.8cqi, 0.85rem);
		justify-content: center;
		width: 100%;
	}
	.choice {
		position: relative;
		font-family: var(--digits);
		font-size: clamp(1.1rem, 4cqi, 1.65rem);
		min-height: 48px;
		min-width: 3.8em;
		padding: 0.35rem 1rem;
	}
	.choice.serif {
		font-family: Georgia, 'Times New Roman', serif;
		letter-spacing: 0.06em;
	}
	.picked {
		background: #ffe27a;
		border-width: 4px;
		font-weight: 700;
	}
	.right {
		outline: 4px solid var(--good);
		outline-offset: 2px;
	}
	.tick {
		position: absolute;
		top: -0.65rem;
		right: -0.65rem;
		display: grid;
		place-items: center;
		width: 1.4rem;
		height: 1.4rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-family: var(--hand);
		font-size: 0.9rem;
		line-height: 1;
	}
	@media (max-height: 500px) {
		.choice {
			min-height: 44px;
			font-size: 1.05rem;
			padding: 0.25rem 0.75rem;
		}
	}
</style>
