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
		note,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { items: number[]; dir: Dir; colored?: boolean; note?: string; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	let picked = $state<number[]>([]);
	const slots = $derived(reveal ? sorted(items, dir) : picked);
	/** < or > only once the order is known to be right (correct, or revealed); until then a neutral dot. */
	const signed = $derived(reveal || locked);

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
	<p class="label">{note ? `${note} · ` : ''}{dir === 'up' ? 'De menor a mayor' : 'De mayor a menor'}</p>
	<div class="slots">
		{#each items as _, k (k)}
			{#if k > 0}<span class={['sign', { neutral: !signed }]}>{signed ? (dir === 'up' ? '<' : '>') : '·'}</span>{/if}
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
			<button class="btn clear" disabled={picked.length === 0} onclick={() => (picked = [])}>Borrar</button>
		</div>
	{/if}
</div>

<style>
	.order {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.3rem, 1.5vh, 1rem);
		max-width: 100%;
	}
	.label {
		margin: 0;
		font-size: min(1.3rem, 5.5vh);
	}
	.slots {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
	}
	.slot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: clamp(44px, min(14cqi, 11vh), 4.5rem);
		height: clamp(44px, min(14cqi, 11vh), 4.5rem);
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
	.sign.neutral {
		color: var(--pencil);
	}
	.sign {
		font-family: var(--digits);
		font-size: clamp(1.4rem, 6cqi, 2rem);
		line-height: 1;
		font-weight: 700;
	}
	.choices {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.6rem;
	}
	.choice {
		font-family: var(--digits);
		font-size: clamp(1.4rem, min(6cqi, 8vh), 2rem);
		min-width: 3em;
		min-height: 44px;
		padding-block: 0;
	}
	.choice:disabled {
		opacity: 0.3;
	}
	.clear {
		min-height: 44px;
		padding-block: 0;
		font-size: 1.2rem;
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
</style>
