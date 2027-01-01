<script lang="ts">
	import { expectedReduced, lendingZeros, type RegroupingMarks } from '$lib/math/subtraction';
	import Keypad from './Keypad.svelte';

	let {
		minuend,
		subtrahend,
		answer = $bindable(null),
		marks = $bindable({ crossed: [], reduced: {} }),
		reveal = false,
		locked = false,
		allowMarks = true
	}: {
		minuend: number;
		subtrahend: number;
		answer?: number | null;
		marks?: RegroupingMarks;
		/** Animate the full worked solution, including the optional lent 1. */
		reveal?: boolean;
		locked?: boolean;
		/** False on Paper Steps: the regrouping happens in the notebook. */
		allowMarks?: boolean;
	} = $props();

	const top = String(minuend).split('').map(Number);
	const width = top.length;
	const bottom = String(subtrahend).padStart(width, ' ').split('');
	const placeColor = ['var(--units)', 'var(--tens)', 'var(--hundreds)', 'var(--ink)'];
	// column index from the left → place value (0 = units)
	const place = (i: number) => width - 1 - i;
	const col = (p: number) => width - 1 - p;

	let crossed: boolean[] = $state(Array(width).fill(false));
	let reduced: string[] = $state(Array(width).fill(''));
	let typed: string[] = $state(Array(width).fill(''));
	let cursor: { row: 'reduced' | 'answer'; i: number } = $state({ row: 'answer', i: width - 1 });
	let showLent = $state(false);

	const correct = String(minuend - subtrahend)
		.padStart(width, ' ')
		.split('');

	$effect(() => {
		if (!reveal) return;
		// In a Chained regrouping a 0 can only lend after the digit past it has lent (403: the 4, then the 0).
		const zeros = lendingZeros(minuend, subtrahend);
		const source = (p: number): number => (zeros.has(p) ? source(p + 1) : p);
		const lenders = [...expectedReduced(minuend, subtrahend)].sort((a, b) => source(a[0]) - source(b[0]) || b[0] - a[0]);
		const timeline: (() => void)[] = [];
		for (const [p, d] of lenders) {
			timeline.push(() => (crossed[col(p)] = true));
			timeline.push(() => (reduced[col(p)] = String(d)));
			timeline.push(() => (showLent = true));
		}
		for (let i = width - 1; i >= 0; i--) timeline.push(() => (typed[i] = correct[i].trim()));
		let k = 0;
		const timer = setInterval(() => (k < timeline.length ? timeline[k++]() : clearInterval(timer)), 700);
		return () => clearInterval(timer);
	});

	$effect(() => {
		const s = typed.join('').trim();
		const gap = typed.some((d, i) => d === '' && typed.slice(0, i).some((x) => x !== ''));
		answer = s === '' || gap ? null : Number(s);
	});

	$effect(() => {
		const r: Record<number, number | undefined> = {};
		crossed.forEach((c, i) => c && reduced[i] !== '' && (r[place(i)] = Number(reduced[i])));
		marks = { crossed: crossed.flatMap((c, i) => (c ? [place(i)] : [])), reduced: r };
	});

	const canMark = (i: number) => allowMarks && !locked && !reveal && i < width - 1;

	function setCrossed(i: number, on: boolean) {
		crossed[i] = on;
		if (on) cursor = { row: 'reduced', i };
		else {
			reduced[i] = '';
			cursor = { row: 'answer', i: width - 1 };
		}
	}

	// A tap toggles the cross-out; a sideways swipe across the digit always crosses it.
	let downX = 0;
	function pointerDown(e: PointerEvent) {
		downX = e.clientX;
	}
	function pointerUp(e: PointerEvent, i: number) {
		if (!canMark(i)) return;
		const swiped = Math.abs(e.clientX - downX) > 12;
		setCrossed(i, swiped ? true : !crossed[i]);
	}

	function key(k: string) {
		if (locked) return;
		const row = cursor.row === 'reduced' ? reduced : typed;
		const { i } = cursor;
		if (k === '⌫') {
			if (cursor.row === 'answer' && typed[i] === '' && i < width - 1) cursor = { row: 'answer', i: i + 1 };
			row[cursor.i] = '';
			return;
		}
		row[i] = k;
		if (cursor.row === 'reduced') cursor = { row: 'answer', i: typed.lastIndexOf('') === -1 ? width - 1 : typed.lastIndexOf('') };
		else if (i > 0) cursor = { row: 'answer', i: i - 1 };
	}
</script>

<div class="wrap">
	<div class="sheet" style:--cols={width + 1}>
		<!-- reduced digits written in pencil above crossed-out ones -->
		<span></span>
		{#each top as _, i (i)}
			<span class="cell mark">
				{#if crossed[i]}
					<button
						class="pencil-box"
						class:empty={reduced[i] === ''}
						class:cursor={!locked && cursor.row === 'reduced' && cursor.i === i}
						onclick={() => !locked && (cursor = { row: 'reduced', i })}
					>
						{reduced[i]}
					</button>
				{/if}
			</span>
		{/each}

		<!-- minuend -->
		<span></span>
		{#each top as d, i (i)}
			<button
				class="cell digit"
				style:color={placeColor[place(i)]}
				class:tappable={canMark(i)}
				onpointerdown={pointerDown}
				onpointerup={(e) => pointerUp(e, i)}
			>
				{#if showLent && i > 0 && crossed[i - 1]}<span class="lent pencil">1</span>{/if}
				<span class:crossed={crossed[i]}>{d}</span>
			</button>
		{/each}

		<!-- subtrahend -->
		<span class="cell digit sign under">−</span>
		{#each bottom as d, i (i)}
			<span class="cell digit under" style:color={placeColor[place(i)]}>{d.trim()}</span>
		{/each}

		<!-- answer -->
		<span></span>
		{#each typed as d, i (i)}
			<button
				class="cell digit answer"
				class:cursor={!locked && cursor.row === 'answer' && cursor.i === i}
				onclick={() => !locked && (cursor = { row: 'answer', i })}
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
		/* One column-subtraction cell: the old 1.6× scale, now laid out for real so it can wrap. */
		--c: calc(var(--cell) * 1.6);
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem calc(var(--cell) * 2);
		align-items: center;
		justify-content: center;
	}
	.sheet {
		display: grid;
		grid-template-columns: repeat(var(--cols), var(--c));
		grid-auto-rows: var(--c);
		font-family: var(--digits);
	}
	.cell {
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		background: none;
		border: none;
		padding: 0;
		font-family: var(--digits);
		touch-action: none;
	}
	.digit {
		font-size: calc(var(--c) * 0.82);
		font-weight: 700;
	}
	.sign {
		color: var(--ink);
	}
	.tappable {
		cursor: pointer;
		border-radius: 6px;
		outline: 2px dashed transparent;
	}
	.tappable:hover {
		outline-color: var(--pencil);
	}
	.mark {
		align-items: flex-end;
	}
	.pencil,
	.pencil-box {
		color: var(--pencil);
		font-family: var(--digits);
		font-size: calc(var(--c) * 0.53);
		font-weight: 400;
		animation: write 0.3s ease-out;
	}
	.pencil-box {
		min-width: 44px;
		height: 44px;
		padding: 0;
		background: none;
		border: none;
		border-radius: 4px;
	}
	.pencil-box.empty {
		border: 2.5px dashed var(--pencil);
	}
	.lent {
		position: absolute;
		left: 2px;
		top: 3px;
	}
	.crossed {
		position: relative;
	}
	.crossed::after {
		content: '';
		position: absolute;
		left: -6px;
		right: -6px;
		top: 50%;
		border-top: 4px solid var(--ink);
		transform: rotate(-35deg);
		animation: strike 0.25s ease-out;
	}
	.under {
		border-bottom: 5px solid var(--ink);
	}
	.answer {
		color: var(--ink);
	}
	.cursor {
		background: rgba(255, 226, 122, 0.7);
		border-radius: 4px;
	}
	@keyframes write {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
	}
	@keyframes strike {
		from {
			transform: rotate(-35deg) scaleX(0);
		}
	}
</style>
