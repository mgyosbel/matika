<script lang="ts">
	import Keypad from './Keypad.svelte';

	/** A shared answer Widget: shows `text` with a box, and types a whole number into it with the Keypad. */
	let {
		text,
		note,
		maxLength,
		answer = $bindable(null),
		locked = false
	}: { text: string; note?: string; maxLength: number; answer?: number | null; locked?: boolean } = $props();

	let typed = $state('');

	$effect(() => {
		answer = typed === '' ? null : Number(typed);
	});

	function key(k: string) {
		if (locked) return;
		if (k === '⌫') typed = typed.slice(0, -1);
		else if (typed.length < maxLength) typed += k;
	}
</script>

<div class="paper">
	<div class="card">
		{#if note}<div class="note">{note}</div>{/if}
		<div class="sum">
			{text} <span class="box">{typed}</span>
		</div>
	</div>
	{#if !locked}<Keypad onkey={key} />{/if}
</div>

<style>
	.paper {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: clamp(0.5rem, 3cqi, 1.5rem) clamp(1rem, 4cqi, 2rem);
		align-items: center;
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 2cqi, 1rem);
	}
	.note {
		color: var(--pencil);
		font-size: 1.2rem;
	}
	.sum {
		font-family: var(--digits);
		font-size: min(clamp(1.5rem, 8.5cqi, 3rem), 11cqh);
		font-weight: 700;
		white-space: nowrap;
	}
	/* Short landscape phones: a smaller sum so the card sits beside the two-row Keypad. */
	@media (max-height: 500px) {
		.paper {
			gap: 0.5rem 1rem;
		}
		.sum {
			font-size: 1.6rem;
		}
	}
	.box {
		display: inline-block;
		min-width: 2.4em;
		border-bottom: 3px dashed var(--ink);
		text-align: center;
	}
</style>
