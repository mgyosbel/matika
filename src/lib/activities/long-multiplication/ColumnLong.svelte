<script lang="ts">
	import { pressKey, type Sheet } from '$lib/math/column-sheet';
	import { longSheet, longSheetProduct } from '$lib/math/long-multiplication';
	import Keypad from '$lib/widgets/Keypad.svelte';

	/**
	 * b × a with a two-digit b, written as Spain does (ADR 0001): a on top, × b below, a line, the first partial
	 * product, the second shifted one place left with its units cell left blank, a line, the sum. The child types the
	 * first row, then the second, then the sum, each units first. The dashed carry row above a shows the carries of
	 * the row being typed only, so the first row's carries are never reused in the second; carries are never graded.
	 */
	let {
		a,
		b,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { a: number; b: number; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	// svelte-ignore state_referenced_locally
	const info = longSheet(a, b);
	const { width, order, correct } = info;
	const PLACE = ['units', 'tens', 'hundreds', 'thousands', 'tenthousands'];
	const LETTER = ['U', 'D', 'C', 'UM', 'DM'];
	const NAME = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar'];
	const ROW = ['de la primera fila', 'de la segunda fila', 'del resultado'];
	/** Places from the left: width − 1 … 0. */
	const places = Array.from({ length: width }, (_, i) => width - 1 - i);
	const digitOf = (x: number, place: number) => (x >= 10 ** place ? String(Math.floor(x / 10 ** place) % 10) : '');
	const cell = (r: number, p: number) => r * width + p;
	const carryCell = (r: number, p: number) => 3 * width + r * width + p;
	const rowOf = (i: number) => (i < 3 * width ? Math.floor(i / width) : Math.floor((i - 3 * width) / width));

	let sheet: Sheet = $state({ typed: Array(info.cells).fill(''), cursor: order[0] });
	const typed = $derived(sheet.typed);
	const cursor = $derived(sheet.cursor);
	const active = $derived(rowOf(cursor));

	$effect(() => {
		if (!reveal) return;
		let k = 0;
		const timer = setInterval(() => {
			if (k >= order.length) return clearInterval(timer);
			const i = order[k++];
			sheet.cursor = i;
			sheet.typed[i] = correct[i];
		}, 600);
		return () => clearInterval(timer);
	});

	$effect(() => {
		answer = longSheetProduct(sheet.typed, width);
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
			{@const old = active > 0 ? typed[carryCell(0, p)] : ''}
			{#if order.includes(carryCell(active, p))}
				<span class="carry-slot">
					{#if old}<span class="old-carry" aria-hidden="true">{old}</span>{/if}
					<button
						class={['cell', 'carried', PLACE[p], { cursor: !locked && cursor === carryCell(active, p) }]}
						aria-label="lo que te llevas a las {NAME[p]} {ROW[active]}"
						onclick={() => go(carryCell(active, p))}
					>
						{typed[carryCell(active, p)]}
					</button>
				</span>
			{:else if old}
				<span class="carry-slot"><span class="old-carry" aria-hidden="true">{old}</span></span>
			{:else}
				<span></span>
			{/if}
		{/each}

		<span></span>
		{#each places as p (p)}<span class={['cell', 'digit', PLACE[p]]}>{digitOf(a, p)}</span>{/each}

		<span class="cell digit sign under">×</span>
		{#each places as p (p)}<span class={['cell', 'digit', 'under', PLACE[p]]}>{digitOf(b, p)}</span>{/each}

		{#each [0, 1, 2] as r (r)}
			<span class={['cell', 'digit', 'sign', { under: r === 1 }]}>{r === 1 ? '+' : ''}</span>
			{#each places as p (p)}
				{#if order.includes(cell(r, p))}
					<button
						class={['cell', 'digit', 'answer', { under: r === 1, cursor: !locked && cursor === cell(r, p) }]}
						aria-label="{NAME[p]} {ROW[r]}"
						onclick={() => go(cell(r, p))}
					>
						{typed[cell(r, p)]}
					</button>
				{:else}
					<span class={['cell', { under: r === 1 }]}></span>
				{/if}
			{/each}
		{/each}
	</div>

	{#if !locked}
		<Keypad onkey={key} />
	{/if}
</div>

<style>
	.wrap {
		--c: clamp(44px, min(calc(var(--cell) * 1.4), 9cqi, 10cqb), calc(var(--cell) * 1.4));
		display: flex;
		flex-wrap: wrap;
		gap: 1rem calc(var(--cell) * 2);
		align-items: center;
		justify-content: center;
	}
	.sheet {
		display: grid;
		grid-template-columns: calc(var(--c) * 0.8) repeat(calc(var(--cols) - 1), var(--c));
		grid-template-rows: calc(var(--c) * 0.5) max(44px, calc(var(--c) * 0.6)) repeat(5, var(--c));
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
	.carry-slot {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.old-carry {
		position: absolute;
		top: 0;
		right: 2px;
		font-size: calc(var(--c) * 0.34);
		font-weight: 700;
		color: var(--pencil);
		opacity: 0.5;
		text-decoration: line-through;
		pointer-events: none;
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
		font-size: calc(var(--c) * 0.78);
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
	.thousands,
	.tenthousands {
		color: var(--thousands);
	}
	.sign {
		color: var(--ink);
	}
	.under {
		border-bottom: 4px solid var(--ink);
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
	/* Short landscape phones: the sheet beside the Keypad, every cell 44 px. */
	@media (max-height: 500px) {
		.wrap {
			--c: 44px;
			gap: 0.5rem 1rem;
		}
		.sheet {
			grid-template-rows: 22px 44px repeat(5, 44px);
		}
	}
</style>
