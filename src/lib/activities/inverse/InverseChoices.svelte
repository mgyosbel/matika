<script lang="ts">
	/**
	 * Colour-blind-safe choice buttons for P3.
	 * - Before reveal: picked button has solid thick outline, warm fill, and a ✓︎ badge.
	 * - After reveal: the correct option shows solid good outline + ✓︎ badge; a wrong picked
	 *   option shows a dashed outline + ✗︎ badge (never ✓︎ on a wrong option!).
	 */
	let {
		options,
		correctIndex,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		digits = true
	}: {
		options: { label: string; value: number }[];
		correctIndex: number;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		digits?: boolean;
	} = $props();

	const stateOf = (value: number) => {
		const picked = answer === value;
		const isRight = reveal && value === correctIndex;
		const isWrongPicked = reveal && picked && value !== correctIndex;
		return { picked, isRight, isWrongPicked };
	};
</script>

<div class={['choices', { grid: options.length === 4 }]} role="radiogroup">
	{#each options as o (o.value)}
		<button
			class={[
				'btn',
				'choice',
				{
					digits,
					picked: stateOf(o.value).picked && !reveal,
					right: stateOf(o.value).isRight,
					wrong: stateOf(o.value).isWrongPicked
				}
			]}
			role="radio"
			aria-checked={stateOf(o.value).picked}
			disabled={locked}
			onclick={() => (answer = o.value)}
		>
			{o.label}{#if (stateOf(o.value).picked && !reveal) || stateOf(o.value).isRight}<span class="badge ok" aria-hidden="true">
					&#x2713;&#xFE0E;
				</span>{:else if stateOf(o.value).isWrongPicked}<span class="badge no" aria-hidden="true">&#x2717;&#xFE0E;</span>{/if}
		</button>
	{/each}
</div>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		justify-content: center;
	}
	.choices.grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 0.55rem;
		width: min(100%, 16rem);
	}
	.choices.grid .choice {
		min-width: 0;
		width: 100%;
	}
	.choice {
		position: relative;
		font-size: clamp(1.1rem, 4.4cqi, 1.35rem);
		min-height: 50px;
		min-width: 5.5em;
		padding: 0.4rem 0.9rem;
		white-space: nowrap;
	}
	.choice.digits {
		font-family: var(--digits);
		font-weight: 700;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.right {
		background: #d9f3e0;
		outline: 3px solid var(--good);
		outline-offset: 2px;
	}
	.wrong {
		background: #fbe1e1;
		border-style: dashed;
		outline: 3px dashed var(--ink);
		outline-offset: 2px;
	}
	.badge {
		position: absolute;
		top: -0.55rem;
		right: -0.55rem;
		display: grid;
		place-items: center;
		width: 1.35rem;
		height: 1.35rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-family: var(--body, inherit);
		font-size: 0.9rem;
		line-height: 1;
	}
	.badge.ok {
		border-color: var(--good);
		color: var(--good);
	}
	.badge.no {
		border-style: dashed;
		color: var(--ink);
	}
	@media (max-width: 600px) and (orientation: portrait) {
		.choices.grid {
			width: min(100%, 18rem);
		}
		.choice {
			min-height: 48px;
			font-size: 1.2rem;
		}
	}
	@media (max-height: 500px) {
		.choices.grid {
			gap: 0.4rem;
			width: min(100%, 14rem);
		}
		.choice {
			min-height: 44px;
			min-width: 4.5em;
			padding: 0.25rem 0.65rem;
			font-size: 1.05rem;
		}
	}
</style>
