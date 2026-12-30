<script lang="ts">
	import { formatTyped } from '$lib/math/big-numbers';
	import Keypad from '$lib/widgets/Keypad.svelte';

	/** Numeric answer entry displaying digits grouped with U+202F narrow no-break spaces from 5 digits on. */
	let {
		text = '',
		note,
		maxLength = 9,
		compact = false,
		answer = $bindable(null),
		locked = false
	}: {
		text?: string;
		note?: string;
		maxLength?: number;
		compact?: boolean;
		answer?: string | null;
		locked?: boolean;
	} = $props();

	let typed = $state('');

	$effect(() => {
		answer = typed === '' ? null : typed;
	});

	function key(k: string) {
		if (locked) return;
		if (k === '⌫') typed = typed.slice(0, -1);
		else if (typed.length < maxLength) typed += k;
	}

	const display = $derived(formatTyped(typed));
</script>

<div class="entry">
	<div class="card">
		{#if note}<div class="note">{note}</div>{/if}
		<div class="sum">
			{#if text}<span class="prefix">{text}</span>{/if}
			<span class={['box', { single: compact || maxLength === 1 }]} aria-live="polite" aria-label={display || 'vacío'}>{display}</span>
		</div>
	</div>
	{#if !locked}<Keypad onkey={key} />{/if}
</div>

<style>
	.entry {
		flex: 1 1 0;
		min-width: min-content;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: clamp(0.25rem, 1.2cqb, 0.55rem) clamp(0.6rem, 2.2cqi, 1.2rem);
	}
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.2rem, 1cqb, 0.5rem);
	}
	.note {
		color: var(--pencil);
		font-size: clamp(0.9rem, 3cqi, 1.15rem);
	}
	.sum {
		display: flex;
		align-items: baseline;
		justify-content: center;
		gap: 0.3rem;
		font-family: var(--digits);
		font-size: clamp(1.25rem, 4.6cqi, 2.1rem);
		font-weight: 700;
		line-height: 1.05;
		white-space: nowrap;
	}
	.box {
		display: inline-block;
		min-width: clamp(5rem, 18cqi, 8.5rem);
		min-height: 1.25em;
		padding: 0 0.25rem;
		border-bottom: 3px dashed var(--ink);
		text-align: center;
	}
	.box.single {
		min-width: 2.2em;
	}
	@media (max-height: 500px) {
		.entry {
			gap: 0.35rem 0.9rem;
		}
		.sum {
			font-size: 1.35rem;
		}
		.box:not(.single) {
			min-width: 6.2rem;
		}
	}
	@media (orientation: portrait) and (max-width: 600px) {
		.entry {
			flex-direction: column;
			gap: 0.45rem;
		}
		.sum {
			font-size: 1.55rem;
		}
	}
</style>
