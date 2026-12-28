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
		/* Counts as only as wide as the Keypad when a parent wraps, so it can sit beside a picture,
		   then grows to put the sum beside the Keypad when there is room. */
		flex: 1 1 0;
		min-width: min-content;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: clamp(0.5rem, 3cqi, 1.5rem) 2rem;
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
		font-size: clamp(1.5rem, 8.5cqi, 3rem);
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
	/* Phones held upright: the box fits beside the four-column Keypad. */
	@media (orientation: portrait) and (max-width: 600px) {
		.paper {
			column-gap: 1rem;
		}
		.card {
			gap: 0.2rem;
		}
		.note {
			font-size: 1rem;
		}
	}
	.box {
		display: inline-block;
		min-width: 2.4em;
		border-bottom: 3px dashed var(--ink);
		text-align: center;
	}
</style>
