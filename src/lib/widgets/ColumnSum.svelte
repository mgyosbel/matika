<script lang="ts">
	import { CARRY_CELL, pressKey, sheetAnswer, sheetOf, typingOrder, type Sheet } from '$lib/math/column-sheet';
	import { opSign } from '$lib/math/format';
	import Keypad from './Keypad.svelte';

	/**
	 * Two-digit addition or subtraction written in columns, units under units, with a D / U header so the
	 * places are named as well as coloured. The answer is typed units first, then tens. With `carry` (S5) a
	 * small cell above the tens holds the 1 carried from the units: the cursor visits it between the units and the
	 * tens only when the sum carries, and it is never graded (see column-sheet.ts).
	 */
	let {
		op,
		a,
		b,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		carry = false
	}: {
		op: '+' | '-';
		a: number;
		b: number;
		answer?: number | null;
		/** Write the answer digit by digit, units first. */
		reveal?: boolean;
		locked?: boolean;
		carry?: boolean;
	} = $props();

	const WIDTH = 2;
	// svelte-ignore state_referenced_locally
	const top = String(a).padStart(WIDTH, ' ').split('');
	// svelte-ignore state_referenced_locally
	const bottom = String(b).padStart(WIDTH, ' ').split('');
	// svelte-ignore state_referenced_locally
	const correct = String(op === '+' ? a + b : a - b)
		.padStart(WIDTH, ' ')
		.split('');
	const PLACE = ['tens', 'units'];
	const LETTER = ['D', 'U'];
	const NAME = ['decenas', 'unidades'];

	// svelte-ignore state_referenced_locally
	const order = typingOrder(op, a, b, carry);

	let sheet: Sheet = $state(sheetOf(order));
	const typed = $derived(sheet.typed);
	const cursor = $derived(sheet.cursor);

	$effect(() => {
		if (!reveal) return;
		const timeline = order.map((i) => () => (sheet.typed[i] = i === CARRY_CELL ? '1' : correct[i].trim()));
		let k = 0;
		const timer = setInterval(() => (k < timeline.length ? timeline[k++]() : clearInterval(timer)), 700);
		return () => clearInterval(timer);
	});

	$effect(() => {
		answer = sheetAnswer(sheet.typed);
	});

	function key(k: string) {
		if (!locked) sheet = pressKey(sheet, k, order);
	}
</script>

<div class="wrap">
	<div class={['sheet', { carry }]}>
		<span></span>
		{#each LETTER as l, i (i)}<span class={['cell', 'head', PLACE[i]]} aria-label={NAME[i]}>{l}</span>{/each}

		{#if carry}
			<span></span>
			<button
				class={['cell', 'carried', 'tens', { cursor: !locked && cursor === CARRY_CELL }]}
				aria-label="decena que te llevas"
				onclick={() => !locked && (sheet.cursor = CARRY_CELL)}
			>
				{typed[CARRY_CELL]}
			</button>
			<span></span>
		{/if}

		<span></span>
		{#each top as d, i (i)}<span class={['cell', 'digit', PLACE[i]]}>{d.trim()}</span>{/each}

		<span class="cell digit sign under">{opSign(op)}</span>
		{#each bottom as d, i (i)}<span class={['cell', 'digit', 'under', PLACE[i]]}>{d.trim()}</span>{/each}

		<span></span>
		{#each typed.slice(0, WIDTH) as d, i (i)}
			<button
				class={['cell', 'digit', 'answer', { cursor: !locked && cursor === i }]}
				aria-label="{NAME[i]} del resultado"
				onclick={() => !locked && (sheet.cursor = i)}
			>
				{d}
			</button>
		{/each}
	</div>

	{#if !locked}
		<Keypad onkey={key} />
	{/if}
</div>

<style>
	.wrap {
		/* Same cell as ColumnSubtraction: the sheet sits beside the Keypad, or above it on a phone. */
		--c: calc(var(--cell) * 1.6);
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem calc(var(--cell) * 2);
		align-items: center;
		justify-content: center;
	}
	.sheet {
		display: grid;
		grid-template-columns: repeat(3, var(--c));
		grid-template-rows: calc(var(--c) * 0.6) repeat(3, var(--c));
		font-family: var(--digits);
	}
	.sheet.carry {
		grid-template-rows: calc(var(--c) * 0.6) max(44px, calc(var(--c) * 0.6)) repeat(3, var(--c));
	}
	.cell.carried {
		font-size: calc(var(--c) * 0.45);
		font-weight: 700;
		border: 2px dashed var(--pencil);
		border-radius: 6px;
		margin: 0 auto;
		width: max(44px, calc(var(--c) * 0.6));
		min-height: 44px;
	}
	.cell {
		display: flex;
		align-items: center;
		justify-content: center;
		background: none;
		border: none;
		padding: 0;
		font-family: var(--digits);
	}
	.head {
		font-size: calc(var(--c) * 0.4);
		font-weight: 700;
	}
	.digit {
		font-size: calc(var(--c) * 0.82);
		font-weight: 700;
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
	.sign {
		color: var(--ink);
	}
	.under {
		border-bottom: 5px solid var(--ink);
	}
	.answer {
		color: var(--ink);
		min-height: 44px;
	}
	.cursor {
		background: rgba(255, 226, 122, 0.7);
		border-radius: 4px;
	}
	/* Short landscape phones: a smaller sheet so it sits beside the Keypad (answer cells stay 44 px). */
	@media (max-height: 500px) {
		.wrap {
			--c: max(44px, calc(var(--cell) * 1.2));
			gap: 0.5rem 1rem;
		}
	}
</style>
