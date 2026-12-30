<script lang="ts">
	import { cellIndex, COLS, hasPos, ROWS, samePos, type Pos } from '$lib/math/instructions';
	import { sketchCircle, sketchLine, sketchPath, sketchPolygon, sketchRect, type SketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * Hand-drawn 5 × 5 Rough.js grid for P4 · Instrucciones paso a paso.
	 * Colour-blind-safe markers:
	 * - Start: mini robot face + bold "S"
	 * - Goal: hand-drawn flag + bold "M"
	 * - Obstacle: diagonal hatched rock + bold "×"
	 * After reveal: solid ✓︎ ONLY on the right target cell, dashed ✗︎ ONLY on a wrong picked cell.
	 */
	let {
		start,
		goal = null,
		obstacles = [],
		trail = [],
		crashAt = null,
		tap = false,
		answer = $bindable(null),
		locked = false,
		revealTarget = null
	}: {
		start: Pos;
		goal?: Pos | null;
		obstacles?: Pos[];
		trail?: Pos[];
		crashAt?: Pos | null;
		tap?: boolean;
		answer?: number | null;
		locked?: boolean;
		revealTarget?: Pos | null;
	} = $props();

	const S = 24;
	const gridLines = $derived.by(() => {
		const o = { seed: 3, stroke: 'var(--ink)', strokeWidth: 1.1, roughness: 0.65 };
		const p: SketchPath[] = [];
		for (let x = 0; x <= COLS; x++) p.push(...sketchLine(x * S, 0, x * S, ROWS * S, o));
		for (let y = 0; y <= ROWS; y++) p.push(...sketchLine(0, y * S, COLS * S, y * S, o));
		return p;
	});

	const rockPaths = (seed: number): SketchPath[] => [
		...sketchRect(3, 3, S - 6, S - 6, {
			seed,
			stroke: 'var(--ink)',
			strokeWidth: 1.2,
			fill: '#d6d2c8',
			fillStyle: 'hachure',
			hachureGap: 4,
			hachureAngle: -45
		}),
		...sketchPath('M7 7 L17 17 M17 7 L7 17', { seed: seed + 1, stroke: 'var(--ink)', strokeWidth: 2 })
	];

	const robotPaths = (seed: number): SketchPath[] => [
		...sketchRect(3, 3, S - 6, S - 6, {
			seed,
			stroke: 'var(--ink)',
			strokeWidth: 1.2,
			fill: '#cce8cf',
			fillStyle: 'solid'
		}),
		...sketchCircle(S / 2, 10.5, 9.5, {
			seed: seed + 2,
			stroke: 'var(--ink)',
			strokeWidth: 1.2,
			fill: '#fff',
			fillStyle: 'solid'
		}),
		...sketchLine(S / 2, 3.5, S / 2, 5.5, { seed: seed + 3, stroke: 'var(--ink)', strokeWidth: 1.3 })
	];

	const flagPaths = (seed: number): SketchPath[] => [
		...sketchRect(3, 3, S - 6, S - 6, {
			seed,
			stroke: 'var(--ink)',
			strokeWidth: 1.2,
			fill: '#fde6a2',
			fillStyle: 'solid'
		}),
		...sketchLine(7, 5, 7, 17, { seed: seed + 4, stroke: 'var(--ink)', strokeWidth: 1.4 }),
		...sketchPolygon(
			[
				[7, 5.5],
				[18, 8.5],
				[7, 12]
			],
			{ seed: seed + 5, stroke: 'var(--ink)', strokeWidth: 1.1, fill: '#f5b742', fillStyle: 'solid' }
		)
	];

	const cells = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => ({ x, y }))).flat();

	const trailPathD = $derived.by(() => {
		if (trail.length < 2) return '';
		return trail.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x * S + S / 2} ${p.y * S + S / 2}`).join(' ');
	});

	const stepNumberAt = (c: Pos): number | null => {
		for (let i = trail.length - 1; i >= 1; i--) {
			if (samePos(trail[i], c)) return i;
		}
		return null;
	};

	const cellLabel = (c: Pos): string => {
		if (samePos(c, start)) return `Salida, fila ${c.y + 1}, columna ${c.x + 1}`;
		if (goal && samePos(c, goal)) return `Meta, fila ${c.y + 1}, columna ${c.x + 1}`;
		if (hasPos(obstacles, c)) return `Obstáculo, fila ${c.y + 1}, columna ${c.x + 1}`;
		return `Casilla fila ${c.y + 1}, columna ${c.x + 1}`;
	};

	function pickCell(c: Pos) {
		if (!tap || locked) return;
		answer = cellIndex(c);
	}

	const isRight = (c: Pos) => revealTarget !== null && samePos(revealTarget, c);
	const isPicked = (c: Pos) => answer !== null && answer === cellIndex(c);
	const isWrongPicked = (c: Pos) => revealTarget !== null && isPicked(c) && !samePos(revealTarget, c);
	const isCrash = (c: Pos) => crashAt !== null && samePos(crashAt, c);
</script>

<div class="board" role="group" aria-label="Cuadrícula de 5 por 5">
	<svg class="grid-svg" viewBox="-2 -2 {COLS * S + 4} {ROWS * S + 4}" preserveAspectRatio="none" aria-hidden="true">
		<Sketch paths={gridLines} />
		{#if trailPathD}
			<path d={trailPathD} fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3.5 3.5" />
		{/if}
		{#each obstacles as o, i (`obs-${i}`)}
			<g transform="translate({o.x * S} {o.y * S})">
				<Sketch paths={rockPaths(20 + i * 7)} />
			</g>
		{/each}
		<g transform="translate({start.x * S} {start.y * S})">
			<Sketch paths={robotPaths(91)} />
			<circle cx={S / 2} cy="2.6" r="1.1" fill="var(--ink)" />
			<circle cx="10.2" cy="9.7" r="1" fill="var(--ink)" />
			<circle cx="13.8" cy="9.7" r="1" fill="var(--ink)" />
			<path d="M9.8 12.2 Q12 13.6 14.2 12.2" fill="none" stroke="var(--ink)" stroke-width="1" stroke-linecap="round" />
		</g>
		{#if goal}
			<g transform="translate({goal.x * S} {goal.y * S})">
				<Sketch paths={flagPaths(105)} />
			</g>
		{/if}
	</svg>

	{#each cells as c (cellIndex(c))}
		<svelte:element
			this={tap ? 'button' : 'div'}
			class={[
				'cell',
				{
					tap,
					start: samePos(c, start),
					goal: goal !== null && samePos(c, goal),
					obs: hasPos(obstacles, c),
					crash: isCrash(c),
					picked: isPicked(c) && revealTarget === null,
					right: isRight(c),
					wrong: isWrongPicked(c)
				}
			]}
			style:grid-column={c.x + 1}
			style:grid-row={c.y + 1}
			type={tap ? 'button' : undefined}
			aria-label={tap ? cellLabel(c) : undefined}
			aria-pressed={tap ? isPicked(c) : undefined}
			disabled={tap ? locked : undefined}
			onclick={tap ? () => pickCell(c) : undefined}
			role={tap ? undefined : 'presentation'}
		>
			{#if samePos(c, start)}
				<span class="tag start-tag" aria-hidden="true">S</span>
			{:else if goal && samePos(c, goal)}
				<span class="tag goal-tag" aria-hidden="true">M</span>
			{:else if hasPos(obstacles, c)}
				<span class="sr-only">Obstáculo</span>
			{/if}

			{#if stepNumberAt(c) !== null && !(goal && samePos(c, goal))}
				<span class="step-dot" aria-hidden="true">{stepNumberAt(c)}</span>
			{/if}

			{#if isCrash(c)}
				<span class="crash-badge" aria-hidden="true">!</span>
			{/if}

			{#if isRight(c)}
				<span class="badge ok" aria-hidden="true">&#x2713;&#xFE0E;</span>
			{:else if isPicked(c) && revealTarget === null && tap}
				<span class="badge sel" aria-hidden="true">&#x2713;&#xFE0E;</span>
			{:else if isWrongPicked(c)}
				<span class="badge no" aria-hidden="true">&#x2717;&#xFE0E;</span>
			{/if}
		</svelte:element>
	{/each}
</div>

<style>
	.board {
		--c: var(--cell, 54px);
		position: relative;
		display: grid;
		grid-template-columns: repeat(5, var(--c));
		grid-template-rows: repeat(5, var(--c));
		width: calc(var(--c) * 5);
		height: calc(var(--c) * 5);
		background: #fffdf6;
		flex: none;
	}
	.grid-svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 1;
	}
	.cell {
		position: relative;
		z-index: 2;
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
		color: var(--ink);
	}
	button.cell {
		cursor: pointer;
	}
	button.cell:hover:not(:disabled) {
		background: #fff3bf88;
	}
	.cell.picked {
		background: #ffe27a88;
		outline: 3px solid var(--ink);
		outline-offset: -4px;
	}
	.cell.right {
		background: #d9f3e0aa;
		outline: 3px solid var(--good);
		outline-offset: -4px;
	}
	.cell.wrong {
		background: #fbe1e1bb;
		outline: 3px dashed var(--ink);
		outline-offset: -4px;
	}
	.cell.crash {
		box-shadow: inset 0 0 0 3px #b03a2e;
	}
	.tag {
		position: absolute;
		bottom: 2px;
		right: 4px;
		font-weight: 800;
		font-size: clamp(0.75rem, calc(var(--c) * 0.28), 1rem);
		line-height: 1;
		color: var(--ink);
		background: #fffdf6dd;
		padding: 0 2px;
		border-radius: 3px;
	}
	.step-dot {
		display: grid;
		place-items: center;
		width: clamp(1.25rem, calc(var(--c) * 0.44), 1.65rem);
		height: clamp(1.25rem, calc(var(--c) * 0.44), 1.65rem);
		border-radius: 50%;
		background: #ffe27aee;
		border: 2px solid var(--ink);
		font-family: var(--digits);
		font-weight: 700;
		font-size: clamp(0.8rem, calc(var(--c) * 0.3), 1.05rem);
		line-height: 1;
	}
	.crash-badge {
		position: absolute;
		top: 2px;
		left: 3px;
		display: grid;
		place-items: center;
		width: 1.15rem;
		height: 1.15rem;
		border-radius: 50%;
		background: #b03a2e;
		color: #fff;
		font-weight: 800;
		font-size: 0.8rem;
		line-height: 1;
	}
	.badge {
		position: absolute;
		top: 2px;
		right: 2px;
		display: grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: #fff;
		font-size: 0.85rem;
		font-weight: 700;
		line-height: 1;
	}
	.badge.sel {
		border-color: var(--ink);
		color: var(--ink);
	}
	.badge.ok {
		border-color: var(--good);
		color: var(--good);
	}
	.badge.no {
		border-style: dashed;
		color: var(--ink);
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
