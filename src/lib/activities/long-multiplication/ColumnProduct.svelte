<script lang="ts">
	import { pressKey, type Sheet } from '$lib/math/column-sheet';
	import { productSheet, sheetProduct } from '$lib/math/long-multiplication';
	import Keypad from '$lib/widgets/Keypad.svelte';

	/**
	 * b × a written in columns as Spain does (ADR 0001): a on top, × b under its units, a line, the product. A D / U
	 * header names the places. The product is typed units first; a dashed cell above each column of a holds the digit
	 * carried into it, visited only when that column receives a carry and never graded (as S5's ColumnSum).
	 */
	let {
		a,
		b,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { a: number; b: number; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	// svelte-ignore state_referenced_locally
	const sheetInfo = productSheet(a, b);
	const { width, order, steps } = sheetInfo;
	const PLACE = ['units', 'tens', 'hundreds', 'thousands'];
	const LETTER = ['U', 'D', 'C', 'UM'];
	const NAME = ['unidades', 'decenas', 'centenas', 'unidades de millar'];
	/** Places from the left: width − 1 … 0. */
	const places = Array.from({ length: width }, (_, i) => width - 1 - i);
	const digitAt = (x: number, place: number) => (x >= 10 ** place ? String(Math.floor(x / 10 ** place) % 10) : '');
	const carryCell = (place: number) => width + place;
	const correct = (i: number) => {
		if (i >= width) return String(steps[i - width - 1].carryOut);
		if (i < steps.length) return String(steps[i].write);
		const last = steps[steps.length - 1].carryOut;
		return last ? String(last) : '';
	};

	let sheet: Sheet = $state({ typed: Array(sheetInfo.cells).fill(''), cursor: order[0] });
	const typed = $derived(sheet.typed);
	const cursor = $derived(sheet.cursor);

	$effect(() => {
		if (!reveal) return;
		const timeline = order.map((i) => () => (sheet.typed[i] = correct(i)));
		let k = 0;
		const timer = setInterval(() => (k < timeline.length ? timeline[k++]() : clearInterval(timer)), 700);
		return () => clearInterval(timer);
	});

	$effect(() => {
		answer = sheetProduct(sheet.typed, width);
	});

	function key(k: string) {
		if (!locked) sheet = pressKey(sheet, k, order);
	}
	const go = (i: number) => !locked && (sheet.cursor = i);
</script>

<div class="wrap" style="--cols: {width + 1}">
	<div class="sheet">
		<span></span>
		{#each places as p (p)}<span class={['cell', 'head', PLACE[p]]} aria-label={NAME[p]}>{LETTER[p]}</span>{/each}

		<span></span>
		{#each places as p (p)}
			{#if order.includes(carryCell(p))}
				<button
					class={['cell', 'carried', PLACE[p], { cursor: !locked && cursor === carryCell(p) }]}
					aria-label="lo que te llevas a las {NAME[p]}"
					onclick={() => go(carryCell(p))}
				>
					{typed[carryCell(p)]}
				</button>
			{:else}
				<span></span>
			{/if}
		{/each}

		<span></span>
		{#each places as p (p)}<span class={['cell', 'digit', PLACE[p]]}>{digitAt(a, p)}</span>{/each}

		<span class="cell digit sign under">×</span>
		{#each places as p (p)}<span class={['cell', 'digit', 'under', PLACE[p]]}>{p === 0 ? b : ''}</span>{/each}

		<span></span>
		{#each places as p (p)}
			<button class={['cell', 'digit', 'answer', { cursor: !locked && cursor === p }]} aria-label="{NAME[p]} del resultado" onclick={() => go(p)}>
				{typed[p]}
			</button>
		{/each}
	</div>

	{#if !locked}
		<Keypad onkey={key} />
	{/if}
</div>

<style>
	.wrap {
		--c: clamp(44px, min(calc(var(--cell) * 1.6), 13cqi, 11cqb), calc(var(--cell) * 1.6));
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem calc(var(--cell) * 2);
		align-items: center;
		justify-content: center;
	}
	.sheet {
		display: grid;
		grid-template-columns: calc(var(--c) * 0.8) repeat(calc(var(--cols) - 1), var(--c));
		grid-template-rows: calc(var(--c) * 0.6) max(44px, calc(var(--c) * 0.6)) repeat(3, var(--c));
		font-family: var(--digits);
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
	.cell.carried {
		font-size: calc(var(--c) * 0.45);
		font-weight: 700;
		border: 2px dashed var(--pencil);
		border-radius: 6px;
		margin: 0 auto;
		width: max(44px, calc(var(--c) * 0.6));
		min-height: 44px;
	}
	.head {
		font-size: calc(var(--c) * 0.36);
		font-weight: 700;
	}
	.digit {
		font-size: calc(var(--c) * 0.82);
		font-weight: 700;
	}
	.units {
		color: var(--units);
	}
	.tens {
		color: var(--tens);
	}
	.hundreds {
		color: var(--hundreds);
	}
	.thousands {
		color: var(--thousands);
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
		min-width: 44px;
	}
	.cursor {
		background: rgba(255, 226, 122, 0.7);
		border-radius: 4px;
	}
	/* Short landscape phones: a smaller sheet beside the Keypad (cells stay 44 px). */
	@media (max-height: 500px) {
		.wrap {
			--c: 44px;
			gap: 0.5rem 1rem;
		}
	}
</style>
