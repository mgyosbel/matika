<script lang="ts">
	import type { BigChoice } from '$lib/math/big-numbers';

	/** Colour-blind-safe radio group for word choices or comparison operators (<, =, >). */
	let {
		options,
		answer = $bindable(null),
		locked = false,
		layout = 'column',
		ariaLabel = 'Opciones',
		correctValue
	}: {
		options: BigChoice[];
		answer?: string | null;
		locked?: boolean;
		layout?: 'row' | 'column';
		ariaLabel?: string;
		correctValue?: string;
	} = $props();
</script>

<div class={['choices', layout]} role="radiogroup" aria-label={ariaLabel}>
	{#each options as o (o.value)}
		{@const isPicked = answer === o.value}
		{@const isRight = correctValue !== undefined && correctValue === o.value}
		{@const isWrong = correctValue !== undefined && isPicked && !isRight}
		<button
			class={['btn choice', { picked: isPicked, right: isRight, wrong: isWrong, op: layout === 'row' }]}
			role="radio"
			aria-checked={isPicked}
			disabled={locked}
			onclick={() => (answer = o.value)}
		>
			{o.label}{#if isRight || (correctValue === undefined && isPicked)}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{:else if isWrong}<span
					class="tick wrong-badge"
					aria-hidden="true"
				>
					&#x2717;&#xFE0E;
				</span>{/if}
		</button>
	{/each}
</div>

<style>
	.choices {
		display: flex;
		gap: clamp(0.45rem, 1.8cqb, 0.85rem) clamp(0.5rem, 2cqi, 1rem);
		justify-content: center;
		width: 100%;
	}
	.choices.column {
		flex-direction: column;
		align-items: stretch;
		max-width: 32rem;
	}
	.choices.row {
		flex-direction: row;
		flex-wrap: nowrap;
	}
	.choice {
		position: relative;
		min-height: 48px;
		padding: clamp(0.35rem, 1.4cqb, 0.65rem) clamp(0.75rem, 2.5cqi, 1.2rem);
		font-size: clamp(0.95rem, 3.2cqi, 1.28rem);
		line-height: 1.2;
		text-align: center;
	}
	.choice.op {
		font-family: var(--digits);
		font-size: clamp(1.5rem, 5cqi, 2.2rem);
		min-width: clamp(56px, 14cqi, 84px);
		min-height: clamp(52px, 12cqb, 68px);
		padding: 0.25rem 0.75rem;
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
	.wrong {
		border-style: dashed;
		opacity: 0.85;
	}
	.wrong-badge {
		border-style: dashed;
	}
	.tick {
		position: absolute;
		top: -0.6rem;
		right: -0.6rem;
		display: grid;
		place-items: center;
		width: 1.35rem;
		height: 1.35rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-family: var(--hand);
		font-size: 0.85rem;
		line-height: 1;
	}
	@media (max-height: 500px) {
		.choice {
			min-height: 44px;
			padding: 0.25rem 0.65rem;
			font-size: 0.92rem;
			line-height: 1.18;
		}
		.choice.op {
			min-height: 48px;
			min-width: 56px;
			font-size: 1.55rem;
		}
	}
</style>
