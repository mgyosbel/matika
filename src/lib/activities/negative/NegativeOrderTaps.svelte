<script lang="ts">
	import { encodeOrder, sorted, type Dir } from '$lib/math/compare';
	import { formatValue, type NegativeContext } from '$lib/math/negative';

	/**
	 * Tap 4 signed integers in order (from least to greatest or back).
	 * Uses real minus U+2212 and ADR 0001 no-break spaces.
	 */
	let {
		items,
		dir,
		context,
		note,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		items: number[];
		dir: Dir;
		context: NegativeContext;
		note?: string;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	let picked = $state<number[]>([]);
	const slots = $derived(reveal ? sorted(items, dir) : picked);
	const signed = $derived(reveal || locked);

	$effect(() => {
		answer = picked.length === items.length ? encodeOrder(picked) : null;
	});

	function tap(i: number) {
		if (!locked && !picked.includes(i)) picked = [...picked, i];
	}

	const label = $derived(dir === 'up' ? 'De menor a mayor' : 'De mayor a menor');
	const fmt = (n: number) => formatValue(n, context);
</script>

<div class="order">
	<p class="label">{note ? `${note} · ` : ''}{label}</p>
	<div class="slots">
		{#each items as _, k (k)}
			{#if k > 0}<span class={['sign', { neutral: !signed }]}>{signed ? (dir === 'up' ? '<' : '>') : '·'}</span>{/if}
			<span class={['slot', { filled: slots[k] !== undefined }]}>
				{#if slots[k] !== undefined}{fmt(items[slots[k]])}{/if}
			</span>
		{/each}
	</div>
	{#if !locked}
		<div class="choices">
			{#each items as n, i (i)}
				<button class="btn choice" disabled={picked.includes(i)} onclick={() => tap(i)}>{fmt(n)}</button>
			{/each}
			<button class="btn clear" disabled={picked.length === 0} onclick={() => (picked = [])}>Borrar</button>
		</div>
	{/if}
</div>

<style>
	.order {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 2cqb, 1rem);
		max-width: 100%;
	}
	.label {
		margin: 0;
		font-size: clamp(1rem, 3.2cqi, 1.3rem);
		font-weight: 700;
		color: var(--pencil);
	}
	.slots {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: nowrap;
		gap: clamp(0.12rem, 0.8cqi, 0.45rem);
		max-width: 100%;
	}
	.slot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: clamp(2.85rem, 18.5cqi, 5.2rem);
		min-height: clamp(44px, 11cqb, 4.2rem);
		padding: 0 0.2rem;
		border: 3px dashed var(--pencil);
		border-radius: 0.6rem;
		font-family: var(--digits);
		font-size: clamp(0.86rem, 3.6cqi, 1.8rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.slot.filled {
		border-style: solid;
		border-color: var(--ink);
		background: #fff;
	}
	.sign {
		font-family: var(--digits);
		font-size: clamp(0.95rem, 3.2cqi, 1.6rem);
		font-weight: 700;
		line-height: 1;
	}
	.sign.neutral {
		color: var(--pencil);
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: clamp(0.4rem, 1.5cqi, 0.7rem);
	}
	.choice {
		font-family: var(--digits);
		font-size: clamp(1.1rem, 3.8cqi, 1.65rem);
		font-weight: 700;
		min-width: 3.4em;
		min-height: 44px;
		padding: 0.2rem 0.7rem;
		white-space: nowrap;
	}
	.choice:disabled {
		opacity: 0.3;
	}
	.clear {
		min-height: 44px;
		padding: 0.2rem 0.85rem;
		font-size: 1.05rem;
	}
	@media (max-height: 500px) {
		.slot {
			min-width: 3.6rem;
			min-height: 44px;
			font-size: 1.1rem;
		}
		.choice {
			font-size: 1.05rem;
			min-height: 44px;
		}
	}
</style>
