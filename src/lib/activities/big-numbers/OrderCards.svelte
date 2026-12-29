<script lang="ts">
	import { formatBig } from '$lib/math/big-numbers';

	/**
	 * Tap-to-order cards for 3 large numbers. Colour-blind-safe: each picked card
	 * displays its ordinal badge (1.º, 2.º, 3.º) and a thicker border.
	 */
	let {
		nums,
		answer = $bindable(null),
		locked = false,
		dir = 'asc'
	}: {
		nums: number[];
		answer?: string | null;
		locked?: boolean;
		dir?: 'asc' | 'desc';
	} = $props();

	let picked = $state<number[]>([]);

	$effect(() => {
		answer = picked.length === nums.length ? picked.join(',') : null;
	});

	function toggle(n: number) {
		if (locked) return;
		const idx = picked.indexOf(n);
		if (idx !== -1) {
			picked = picked.slice(0, idx);
		} else {
			picked = [...picked, n];
		}
	}

	function clear() {
		if (locked) return;
		picked = [];
	}

	const slotOf = (n: number) => {
		const idx = picked.indexOf(n);
		return idx === -1 ? null : idx + 1;
	};
</script>

<div class="order-wrap">
	<div class="cards" role="group" aria-label={dir === 'asc' ? 'Ordena de menor a mayor' : 'Ordena de mayor a menor'}>
		{#each nums as n (n)}
			{@const slot = slotOf(n)}
			<button type="button" class={['btn card', { chosen: slot !== null }]} aria-pressed={slot !== null} disabled={locked} onclick={() => toggle(n)}>
				<span class={['badge', { empty: slot === null }]} aria-hidden="true">{slot !== null ? `${slot}.º` : '·'}</span>
				<span class="num">{formatBig(n)}</span>
			</button>
		{/each}
	</div>
	{#if !locked && picked.length > 0}
		<button type="button" class="btn reset" onclick={clear}>Volver a ordenar</button>
	{/if}
</div>

<style>
	.order-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.45rem, 2cqb, 0.85rem);
		width: 100%;
		max-width: 24rem;
	}
	.cards {
		display: flex;
		flex-direction: column;
		gap: clamp(0.45rem, 1.8cqb, 0.75rem);
		width: 100%;
	}
	.card {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.75rem;
		min-height: 48px;
		padding: clamp(0.35rem, 1.5cqb, 0.65rem) 0.9rem;
		width: 100%;
	}
	.card.chosen {
		background: #ffe27a;
		border-width: 4px;
		font-weight: 700;
	}
	.badge {
		display: inline-grid;
		place-items: center;
		min-width: 2.1rem;
		height: 2.1rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-family: var(--digits);
		font-size: 0.95rem;
		font-weight: 700;
		flex-shrink: 0;
	}
	.badge.empty {
		border-style: dashed;
		color: var(--pencil);
	}
	.num {
		font-family: var(--digits);
		font-size: clamp(1.15rem, 4.4cqi, 1.65rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.reset {
		min-height: 44px;
		padding: 0.25rem 0.95rem;
		font-size: 1rem;
	}
	@media (max-height: 500px) {
		.card {
			min-height: 44px;
			padding: 0.22rem 0.75rem;
		}
		.badge {
			min-width: 1.75rem;
			height: 1.75rem;
			font-size: 0.85rem;
		}
		.num {
			font-size: 1.15rem;
		}
		.reset {
			font-size: 0.9rem;
			padding: 0.15rem 0.75rem;
		}
	}
</style>
