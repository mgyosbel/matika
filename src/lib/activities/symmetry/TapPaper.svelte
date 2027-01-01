<script lang="ts">
	import { GRID } from '$lib/math/symmetry';

	/**
	 * Squared paper whose squares are tapped on and off; the answer is the mask of tapped squares.
	 * `given` squares are already filled grey and can't be tapped; `open(i)` says which squares can.
	 * Tapped squares are hatched blue, so they differ from the given ones by pattern, not only colour.
	 * With `reveal`, the right squares get a thick dashed outline.
	 */
	let {
		given,
		open,
		axis = false,
		answer = $bindable(null),
		reveal = null,
		locked = false,
		label
	}: {
		given: number;
		open: (i: number) => boolean;
		axis?: boolean;
		answer?: number | null;
		reveal?: number | null;
		locked?: boolean;
		label: string;
	} = $props();

	const cells = Array.from({ length: GRID.cols * GRID.rows }, (_, i) => i);
	const has = (m: number | null, i: number) => m !== null && (m & (1 << i)) !== 0;
	const toggle = (i: number) => (answer = (answer ?? 0) ^ (1 << i));
</script>

<div class="paper" style:--cols={GRID.cols} role="group" aria-label={label}>
	{#each cells as i (i)}
		{@const col = i % GRID.cols}
		{@const row = Math.floor(i / GRID.cols) + 1}
		{#if open(i)}
			<button
				class={['cell', { on: has(answer, i), right: has(reveal, i) }]}
				style:grid-column={col + 1}
				style:grid-row={row}
				aria-pressed={has(answer, i)}
				aria-label={`Cuadro ${i + 1}`}
				disabled={locked}
				onclick={() => toggle(i)}
			></button>
		{:else}
			<div class={['cell', { given: has(given, i), right: has(reveal, i) }]} style:grid-column={col + 1} style:grid-row={row}></div>
		{/if}
	{/each}
	{#if axis}<div class="axis" aria-hidden="true"></div>{/if}
</div>

<style>
	.paper {
		--cell: clamp(44px, min(12cqi, 19cqb), 72px);
		position: relative;
		display: grid;
		grid-template-columns: repeat(var(--cols), var(--cell));
		grid-auto-rows: var(--cell);
		border: 2px solid #9cc3e6;
		background: #fff;
	}
	.cell {
		box-sizing: border-box;
		margin: 0;
		padding: 0;
		border: 1px solid #9cc3e6;
		border-radius: 0;
		background: transparent;
		min-width: 44px;
		min-height: 44px;
		box-shadow: none;
	}
	button.cell {
		cursor: pointer;
	}
	.given {
		background: #8a8f98;
		border: 2px solid var(--ink);
	}
	.on {
		background: repeating-linear-gradient(45deg, #cfe0f7 0 6px, #1d5fb8 6px 9px);
		border: 2px solid #1d5fb8;
	}
	.right {
		outline: 4px dashed var(--good);
		outline-offset: -6px;
	}
	.axis {
		position: absolute;
		top: -8px;
		bottom: -8px;
		left: calc(50% - 2px);
		border-left: 4px dashed #d0402b;
		pointer-events: none;
	}
</style>
