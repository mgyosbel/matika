<script lang="ts">
	import rough from 'roughjs';
	import { solveGalera, type GaleraPlan } from '$lib/math/long-division';

	let {
		dividend,
		divisor,
		showArc = true,
		reveal = true,
		revealedSteps,
		class: cls = ''
	}: {
		dividend: number;
		divisor: number;
		showArc?: boolean;
		reveal?: boolean;
		revealedSteps?: number;
		class?: string;
	} = $props();

	const plan: GaleraPlan = $derived(solveGalera(dividend, divisor));
	const divisorDigits = $derived(String(divisor).split(''));
	const quotientDigits = $derived(String(plan.quotient).split(''));

	const cellW = 36;
	const rowH = 34;
	const padX = 12;
	const arcTop = 18;
	const divCols = $derived(plan.dividendDigits.length);
	const rightCols = $derived(Math.max(divisorDigits.length, quotientDigits.length));
	const dividerX = $derived(padX + divCols * cellW + 8);
	const rightX = $derived(dividerX + 10);
	const totalW = $derived(rightX + rightCols * cellW + padX);

	const shownSteps = $derived(
		revealedSteps !== undefined ? Math.min(revealedSteps, plan.steps.length) : reveal ? plan.steps.length : 0
	);

	type VisualRow =
		| { kind: 'dividend' }
		| { kind: 'minus'; stepIdx: number; productStr: string; startCol: number; endCol: number }
		| {
				kind: 'remainder';
				stepIdx: number;
				text: string;
				endCol: number;
				broughtDownDigits: { digit: number; col: number }[];
		  };

	const rows: VisualRow[] = $derived.by(() => {
		const out: VisualRow[] = [{ kind: 'dividend' }];
		for (let i = 0; i < shownSteps; i++) {
			const s = plan.steps[i];
			if (s.kind === 'subtract') {
				const prodStr = String(s.product);
				out.push({
					kind: 'minus',
					stepIdx: i,
					productStr: prodStr,
					startCol: s.endCol - prodStr.length + 1,
					endCol: s.endCol
				});
				const remStr = String(s.remainder);
				out.push({
					kind: 'remainder',
					stepIdx: i,
					text: remStr,
					endCol: s.endCol,
					broughtDownDigits:
						s.broughtDown !== null && s.broughtDownCol !== null
							? [{ digit: s.broughtDown, col: s.broughtDownCol }]
							: []
				});
			} else {
				// ADR 0005: cero al cociente skips the `− 0` row and brings down directly.
				// Append to an array so consecutive zeros (X10) never overwrite earlier digits.
				if (s.broughtDown !== null && s.broughtDownCol !== null) {
					const last = out[out.length - 1];
					if (last && last.kind === 'remainder') {
						last.broughtDownDigits.push({ digit: s.broughtDown, col: s.broughtDownCol });
					}
				}
			}
		}
		return out;
	});

	const totalH = $derived(arcTop + rows.length * rowH + 14);

	let svgEl: SVGSVGElement | undefined = $state();

	$effect(() => {
		const svg = svgEl;
		if (!svg) return;
		// Clear only rough-generated nodes
		svg.querySelectorAll('[data-rough]').forEach((n) => n.remove());
		const rc = rough.svg(svg);
		const ink = 'var(--ink, #233040)';
		const accent = 'var(--primary, #2b6cb0)';

		// Galera vertical bar and horizontal bar under divisor
		const bar = rc.line(dividerX, arcTop - 2, dividerX, arcTop + rowH * 2 + 2, {
			stroke: ink,
			strokeWidth: 2.2,
			roughness: 0.7,
			seed: dividend + divisor
		});
		bar.setAttribute('data-rough', '1');
		svg.appendChild(bar);

		const hbar = rc.line(dividerX, arcTop + rowH, rightX + rightCols * cellW + 4, arcTop + rowH, {
			stroke: ink,
			strokeWidth: 2.2,
			roughness: 0.7,
			seed: dividend * 3 + divisor
		});
		hbar.setAttribute('data-rough', '1');
		svg.appendChild(hbar);

		// Grouping arc (el arco) when initialTake > 1
		if (showArc && plan.initialTake > 1) {
			const x1 = padX + 4;
			const x2 = padX + plan.initialTake * cellW - 4;
			const cx = (x1 + x2) / 2;
			const arc = rc.path(`M ${x1} ${arcTop + 4} Q ${cx} ${arcTop - 16} ${x2} ${arcTop + 4}`, {
				stroke: accent,
				strokeWidth: 2.2,
				roughness: 0.9,
				seed: dividend + 17
			});
			arc.setAttribute('data-rough', '1');
			svg.appendChild(arc);
		}

		// Subtraction underlines
		for (let ri = 0; ri < rows.length; ri++) {
			const row = rows[ri];
			if (row.kind !== 'minus') continue;
			const y = arcTop + (ri + 1) * rowH - 2;
			const lx1 = padX + Math.max(0, row.startCol) * cellW - 10;
			const lx2 = padX + (row.endCol + 1) * cellW + 2;
			const line = rc.line(lx1, y, lx2, y, {
				stroke: ink,
				strokeWidth: 1.8,
				roughness: 0.6,
				seed: dividend + ri * 11
			});
			line.setAttribute('data-rough', '1');
			svg.appendChild(line);
		}
	});
</script>

<svg
	bind:this={svgEl}
	class={['galera-svg', cls]}
	viewBox="0 0 {totalW} {totalH}"
	role="img"
	aria-label="División en galera de {dividend} entre {divisor}"
>
	{#each rows as row, ri (ri)}
		{@const cy = arcTop + ri * rowH + rowH * 0.68}
		{#if row.kind === 'dividend'}
			{#each plan.dividendDigits as d, ci (ci)}
				<text class="g-digit" x={padX + ci * cellW + cellW / 2} y={cy}>{d}</text>
			{/each}
			{#each divisorDigits as d, ci (ci)}
				<text class="g-digit g-divisor" x={rightX + ci * cellW + cellW / 2} y={cy}>{d}</text>
			{/each}
		{:else if row.kind === 'minus'}
			<text
				class="g-minus"
				x={padX + Math.max(0, row.startCol) * cellW - 4}
				y={cy}
			>
				−
			</text>
			{#each row.productStr.split('') as d, i (i)}
				<text class="g-digit g-prod" x={padX + (row.startCol + i) * cellW + cellW / 2} y={cy}>{d}</text>
			{/each}
		{:else}
			{#each row.text.split('') as d, i (i)}
				{@const col = row.endCol - row.text.length + 1 + i}
				<text class="g-digit g-rem" x={padX + col * cellW + cellW / 2} y={cy}>{d}</text>
			{/each}
			{#each row.broughtDownDigits as bd (bd.col)}
				<text class="g-digit g-down" x={padX + bd.col * cellW + cellW / 2} y={cy}>
					{bd.digit}
				</text>
			{/each}
		{/if}
	{/each}

	{#if shownSteps > 0}
		{#each quotientDigits.slice(0, shownSteps) as d, ci (ci)}
			<text
				class="g-digit g-quot"
				x={rightX + ci * cellW + cellW / 2}
				y={arcTop + rowH + rowH * 0.68}
			>
				{d}
			</text>
		{/each}
	{/if}
</svg>

<style>
	.galera-svg {
		width: auto;
		height: auto;
		max-width: 100%;
		max-height: min(52cqb, 280px);
		font-variant-numeric: tabular-nums;
	}

	.g-digit {
		font-size: 22px;
		font-weight: 700;
		fill: var(--ink, #233040);
		text-anchor: middle;
	}

	.g-minus {
		font-size: 20px;
		font-weight: 700;
		fill: var(--muted, #546170);
		text-anchor: middle;
	}

	.g-quot {
		fill: var(--primary, #2b6cb0);
	}

	.g-down {
		fill: var(--accent-ink, #1e4e8c);
	}
</style>
