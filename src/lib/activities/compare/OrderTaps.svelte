<script lang="ts">
	import { encodeOrder, sorted, type Dir } from '$lib/math/compare';

	/**
	 * Tap numbers in order: each tap fills the next slot. The answer is the tapped positions
	 * (encodeOrder) once every number is placed, otherwise null. "Borrar" starts again.
	 */
	let {
		items,
		dir,
		colored = false,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { items: number[]; dir: Dir; colored?: boolean; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	let picked = $state<number[]>([]);
	const slots = $derived(reveal ? sorted(items, dir) : picked);

	$effect(() => {
		answer = picked.length === items.length ? encodeOrder(picked) : null;
	});

	function tap(i: number) {
		if (!locked && !picked.includes(i)) picked = [...picked, i];
	}
</script>

{#snippet num(n: number)}
	{#if colored}<span class="tens">{Math.floor(n / 10)}</span><span class="units">{n % 10}</span>{:else}{n}{/if}
{/snippet}

<div class="order">
	<p class="label">{dir === 'up' ? 'De menor a mayor' : 'De mayor a menor'}</p>
	<div class="slots">
		{#each items as _, k (k)}
			{#if k > 0}<span class="sign">{dir === 'up' ? '<' : '>'}</span>{/if}
			<span class={['slot', { filled: slots[k] !== undefined }]}>
				{#if slots[k] !== undefined}{@render num(items[slots[k]])}{/if}
			</span>
		{/each}
	</div>
	{#if !locked}
		<div class="choices">
			{#each items as n, i (i)}
				<button class="btn choice" disabled={picked.includes(i)} onclick={() => tap(i)}>{@render num(n)}</button>
			{/each}
		</div>
		<button class="btn clear" disabled={picked.length === 0} onclick={() => (picked = [])}>Borrar</button>
	{/if}
</div>

<style>
	.order {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		max-width: 100%;
	}
	.label {
		margin: 0;
		font-size: 1.3rem;
	}
	.slots {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
	}
	.slot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: clamp(3.2rem, 14cqi, 4.5rem);
		height: clamp(3.2rem, 14cqi, 4.5rem);
		border: 3px dashed var(--pencil);
		border-radius: 0.6rem;
		font-family: var(--digits);
		font-size: clamp(1.6rem, 7cqi, 2.4rem);
		font-weight: 700;
	}
	.slot.filled {
		border-style: solid;
		border-color: var(--ink);
		background: #fff;
	}
	.sign {
		font-family: var(--digits);
		font-size: 2rem;
		font-weight: 700;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
	}
	.choice {
		font-family: var(--digits);
		font-size: 2rem;
		min-width: 3.5em;
		min-height: 44px;
	}
	.choice:disabled {
		opacity: 0.3;
	}
	.clear {
		min-height: 44px;
		font-size: 1.2rem;
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
</style>
