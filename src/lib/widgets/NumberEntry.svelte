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
		gap: 1.5rem 2rem;
		align-items: center;
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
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
	.box {
		display: inline-block;
		min-width: 2.4em;
		border-bottom: 3px dashed var(--ink);
		text-align: center;
	}
</style>
