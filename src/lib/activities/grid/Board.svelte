<script lang="ts">
	import { cellName, COLS, LETTERS, NUMBERS, ROWS, type Cell, type Mark } from '$lib/math/grid';
	import { sketchLine, sketchPath, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import Icon from '$lib/widgets/Icon.svelte';

	/**
	 * A 5 × 5 grid with letters under the columns and numbers beside the rows (1 at the bottom). Things
	 * sit on squares; `trail` numbers the jumps of a walk; with `tap`, every square is a button named
	 * after its square, and the picked one shows a tick. `reveal` rings the right square and draws `revealIcon` in it.
	 */
	let {
		marks = [],
		trail = [],
		tap = false,
		answer = $bindable(null),
		locked = false,
		reveal = null,
		revealIcon = null,
		ontap
	}: {
		marks?: Mark[];
		trail?: { at: Cell; label: string }[];
		tap?: boolean;
		answer?: string | null;
		locked?: boolean;
		reveal?: Cell | null;
		revealIcon?: Mark['icon'] | 'x' | null;
		ontap?: (c: Cell) => void;
	} = $props();

	const S = 20;
	const lines = $derived.by(() => {
		const o = { seed: 4, stroke: 'var(--ink)', strokeWidth: 1, roughness: 0.6 };
		const p: SketchPath[] = [];
		for (let x = 0; x <= COLS; x++) p.push(...sketchLine(x * S, 0, x * S, ROWS * S, o));
		for (let y = 0; y <= ROWS; y++) p.push(...sketchLine(0, y * S, COLS * S, y * S, o));
		return p;
	});
	const cross = sketchPath('M4 4 L16 16 M16 4 L4 16', { seed: 7, stroke: 'var(--tens)', strokeWidth: 2.5 });
	const tappable = $derived(tap || Boolean(ontap));
	const cells = Array.from({ length: ROWS }, (_, i) => ROWS - 1 - i).flatMap((y) => LETTERS.map((_, x) => [x, y] as Cell));
	const markAt = (c: Cell) => marks.find((m) => m.at[0] === c[0] && m.at[1] === c[1]);
	const trailAt = (c: Cell) => trail.find((t) => t.at[0] === c[0] && t.at[1] === c[1]);
	const isReveal = (c: Cell) => reveal !== null && reveal[0] === c[0] && reveal[1] === c[1];

	function pick(c: Cell) {
		if (locked) return;
		answer = cellName(c);
		ontap?.(c);
	}
</script>

<div class="board" role="group" aria-label="Cuadrícula de A a E y de 1 a 5">
	{#each NUMBERS as n (n)}
		<span class="num" style:grid-row={ROWS + 1 - n} aria-hidden="true">{n}</span>
	{/each}
	{#each LETTERS as l, x (l)}
		<span class="let" style:grid-column={x + 2} aria-hidden="true">{l}</span>
	{/each}
	<svg class="lines" viewBox="-1 -1 {COLS * S + 2} {ROWS * S + 2}" preserveAspectRatio="none" aria-hidden="true">
		<Sketch paths={lines} />
	</svg>
	{#each cells as c (cellName(c))}
		{@const m = markAt(c)}
		{@const t = trailAt(c)}
		{@const picked = answer === cellName(c)}
		<svelte:element
			this={tappable ? 'button' : 'div'}
			class={['cell', { tap: tappable, picked, right: isReveal(c) }]}
			style:grid-column={c[0] + 2}
			style:grid-row={ROWS - c[1]}
			aria-label={tappable ? `Casilla ${cellName(c)}` : undefined}
			aria-pressed={tap ? picked : undefined}
			disabled={tappable ? locked : undefined}
			onclick={tappable ? () => pick(c) : undefined}
			role={tappable ? undefined : 'presentation'}
		>
			{#if m}<Icon id={m.icon} size="80%" seed={c[0] * 5 + c[1] + 1} />{/if}
			{#if isReveal(c) && revealIcon && !m}
				{#if revealIcon === 'x'}
					<svg viewBox="0 0 20 20" class="x" aria-hidden="true"><Sketch paths={cross} /></svg>
				{:else}
					<Icon id={revealIcon} size="80%" seed={c[0] * 5 + c[1] + 1} />
				{/if}
			{/if}
			{#if t}<span class="jump">{t.label}</span>{/if}
			{#if picked && tap}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
		</svelte:element>
	{/each}
</div>

<style>
	.board {
		--c: var(--cell, 52px);
		display: grid;
		grid-template-columns: 1.4em repeat(5, var(--c));
		grid-template-rows: repeat(5, var(--c)) 1.5em;
		position: relative;
		font-size: clamp(1rem, 3.5cqi, 1.3rem);
		font-weight: bold;
	}
	.num,
	.let {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.num {
		grid-column: 1;
	}
	.let {
		grid-row: 6;
	}
	.lines {
		grid-column: 2 / 7;
		grid-row: 1 / 6;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 1;
	}
	.cell {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		width: var(--c);
		height: var(--c);
		min-width: 44px;
		min-height: 44px;
		margin: 0;
		padding: 0;
		border: none;
		background: transparent;
		font: inherit;
		color: inherit;
	}
	button.cell {
		cursor: pointer;
	}
	button.cell:hover:not(:disabled) {
		background: color-mix(in srgb, var(--warn) 18%, var(--paper));
	}
	.picked {
		background: color-mix(in srgb, var(--warn) 45%, var(--paper));
		box-shadow: inset 0 0 0 4px var(--ink);
	}
	.right {
		outline: 4px dashed var(--good);
		outline-offset: -6px;
	}
	.x {
		width: 70%;
		height: 70%;
	}
	.jump {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.2em;
		color: var(--ink);
		background: color-mix(in srgb, var(--warn) 45%, transparent);
		border-radius: 50%;
		margin: 18%;
	}
	.tick {
		position: absolute;
		top: 1px;
		right: 3px;
		font-size: 0.9em;
	}
</style>
