<script lang="ts">
	import { opSign } from '$lib/math/format';
	import Keypad from './Keypad.svelte';

	/**
	 * Two-digit addition or subtraction written in columns, units under units, with a D / U header so the
	 * places are named as well as coloured. The answer is typed units first, then tens. No Regrouping marks:
	 * S5 can add a carry row above the tens.
	 */
	let {
		op,
		a,
		b,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		op: '+' | '-';
		a: number;
		b: number;
		answer?: number | null;
		/** Write the answer digit by digit, units first. */
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const WIDTH = 2;
	// svelte-ignore state_referenced_locally
	const top = String(a).padStart(WIDTH, ' ').split('');
	// svelte-ignore state_referenced_locally
	const bottom = String(b).padStart(WIDTH, ' ').split('');
	// svelte-ignore state_referenced_locally
	const correct = String(op === '+' ? a + b : a - b).padStart(WIDTH, ' ').split('');
	const PLACE = ['tens', 'units'];
	const LETTER = ['D', 'U'];
	const NAME = ['decenas', 'unidades'];

	let typed: string[] = $state(Array(WIDTH).fill(''));
	let cursor = $state(WIDTH - 1);

	$effect(() => {
		if (!reveal) return;
		const timeline = [1, 0].map((i) => () => (typed[i] = correct[i].trim()));
		let k = 0;
		const timer = setInterval(() => (k < timeline.length ? timeline[k++]() : clearInterval(timer)), 700);
		return () => clearInterval(timer);
	});

	$effect(() => {
		const s = typed.join('').trim();
		const gap = typed[0] !== '' && typed[1] === '';
		answer = s === '' || gap ? null : Number(s);
	});

	function key(k: string) {
		if (locked) return;
		if (k === '⌫') {
			if (typed[cursor] === '' && cursor < WIDTH - 1) cursor += 1;
			typed[cursor] = '';
			return;
		}
		typed[cursor] = k;
		if (cursor > 0) cursor -= 1;
	}
</script>

<div class="wrap">
	<div class="sheet">
		<span></span>
		{#each LETTER as l, i (i)}<span class={['cell', 'head', PLACE[i]]} aria-label={NAME[i]}>{l}</span>{/each}

		<span></span>
		{#each top as d, i (i)}<span class={['cell', 'digit', PLACE[i]]}>{d.trim()}</span>{/each}

		<span class="cell digit sign under">{opSign(op)}</span>
		{#each bottom as d, i (i)}<span class={['cell', 'digit', 'under', PLACE[i]]}>{d.trim()}</span>{/each}

		<span></span>
		{#each typed as d, i (i)}
			<button
				class={['cell', 'digit', 'answer', { cursor: !locked && cursor === i }]}
				aria-label="{NAME[i]} del resultado"
				onclick={() => !locked && (cursor = i)}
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
	/* Short landscape phones: a smaller sheet so it sits beside the two-row Keypad. */
	@media (max-height: 500px) {
		.wrap {
			--c: calc(var(--cell) * 1.2);
			gap: 0.5rem 1rem;
		}
	}
</style>
