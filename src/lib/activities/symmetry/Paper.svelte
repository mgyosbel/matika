<script lang="ts">
	import { GRID, type Cell } from '$lib/math/symmetry';

	/**
	 * Squared paper drawn as a picture: `solid` cells filled grey, `added` cells hatched (the mirror
	 * half, or where a slid figure lands), `ghost` cells as a dashed outline (where it started), the
	 * fold line down the middle with `axis`, and an arrow from `from` to `to` (cell centres).
	 */
	let {
		solid = [],
		added = [],
		ghost = [],
		axis = false,
		arrow,
		size = 'min(clamp(12rem, 50cqi, 24rem), 70cqb * 1.5)'
	}: { solid?: Cell[]; added?: Cell[]; ghost?: Cell[]; axis?: boolean; arrow?: { from: Cell; to: Cell }; size?: string } = $props();

	const S = 20;
	const W = GRID.cols * S;
	const H = GRID.rows * S;
	const mid = (c: Cell): [number, number] => [c[0] * S + S / 2, c[1] * S + S / 2];
</script>

<svg viewBox="-2 -2 {W + 4} {H + 4}" style:width={size} role="img" aria-label="papel de cuadros">
	<defs>
		<pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
			<rect width="5" height="5" fill="#cfe0f7" />
			<line x1="0" y1="0" x2="0" y2="5" stroke="#1d5fb8" stroke-width="2" />
		</pattern>
	</defs>
	{#each Array.from({ length: GRID.cols + 1 }, (_, i) => i) as i (i)}
		<line class="grid" x1={i * S} y1="0" x2={i * S} y2={H} />
	{/each}
	{#each Array.from({ length: GRID.rows + 1 }, (_, i) => i) as i (i)}
		<line class="grid" x1="0" y1={i * S} x2={W} y2={i * S} />
	{/each}
	{#each solid as [c, r] (`${c},${r}`)}
		<rect class="solid" x={c * S} y={r * S} width={S} height={S} />
	{/each}
	{#each added as [c, r] (`${c},${r}`)}
		<rect class="added" x={c * S} y={r * S} width={S} height={S} fill="url(#hatch)" />
	{/each}
	{#each ghost as [c, r] (`${c},${r}`)}
		<rect class="ghost" x={c * S + 1.5} y={r * S + 1.5} width={S - 3} height={S - 3} />
	{/each}
	{#if axis}
		<line class="axis" x1={W / 2} y1="-2" x2={W / 2} y2={H + 2} />
	{/if}
	{#if arrow}
		{@const [x1, y1] = mid(arrow.from)}
		{@const [x2, y2] = mid(arrow.to)}
		{@const a = Math.atan2(y2 - y1, x2 - x1)}
		<path
			class="arrow"
			d="M{x1} {y1} L{x2} {y2} M{x2 - 5 * Math.cos(a - 0.5)} {y2 - 5 * Math.sin(a - 0.5)} L{x2} {y2} L{x2 - 5 * Math.cos(a + 0.5)} {y2 - 5 * Math.sin(a + 0.5)}"
		/>
	{/if}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
	}
	.grid {
		stroke: #9cc3e6;
		stroke-width: 0.6;
	}
	.solid {
		fill: #8a8f98;
		stroke: var(--ink);
		stroke-width: 1;
	}
	.added {
		stroke: #1d5fb8;
		stroke-width: 1;
	}
	.ghost {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1;
		stroke-dasharray: 2.5 2;
	}
	.axis {
		stroke: #d0402b;
		stroke-width: 1.6;
		stroke-dasharray: 4 3;
	}
	.arrow {
		fill: none;
		stroke: #d0402b;
		stroke-width: 1.6;
		stroke-linecap: round;
	}
</style>
