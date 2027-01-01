<script lang="ts">
	import { daysInMonth, MONTHS, weekday } from '$lib/math/calendar';

	/**
	 * A month's calendar, weeks from lunes to domingo. `rings` outlines dates (thick ring, never colour alone),
	 * `notes` writes a word under a date, and `column` draws a dashed box round one weekday's column.
	 */
	let {
		year,
		month,
		rings = [],
		notes = {},
		column = null
	}: { year: number; month: number; rings?: number[]; notes?: Record<number, string>; column?: number | null } = $props();

	const HEAD = ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'];
	const CW = 40;
	const CH = 34;
	const TOP = 48;
	const first = $derived(weekday(year, month, 1));
	const days = $derived(daysInMonth(year, month));
	const rows = $derived(Math.ceil((first + days) / 7));
	const cells = $derived(Array.from({ length: days }, (_, i) => ({ d: i + 1, x: ((first + i) % 7) * CW, y: TOP + Math.floor((first + i) / 7) * CH })));
	const height = $derived(TOP + rows * CH + 4);
</script>

<svg class="calendar-grid" viewBox="-2 0 {7 * CW + 4} {height}" role="img" aria-label="Calendario de {MONTHS[month - 1]} de {year}">
	<text x={(7 * CW) / 2} y="18" text-anchor="middle" class="title">{MONTHS[month - 1]} de {year}</text>
	{#each HEAD as h, i (h)}
		<text x={i * CW + CW / 2} y="41" text-anchor="middle" class="head">{h}</text>
	{/each}
	{#each cells as { d, x, y } (d)}
		<rect {x} {y} width={CW} height={CH} class="cell" />
		{#if rings.includes(d)}
			<rect x={x + 3} y={y + 3} width={CW - 6} height={CH - 6} rx="8" class="ring" />
		{/if}
		<text x={x + CW / 2} y={y + (notes[d] ? 16 : 23)} text-anchor="middle" class="num" class:with-note={Boolean(notes[d])}>{d}</text>
		{#if notes[d]}
			<text x={x + CW / 2} y={y + 27} text-anchor="middle" class="note">{notes[d]}</text>
		{/if}
	{/each}
	{#if column !== null}
		<rect x={column * CW + 2} y="28" width={CW - 4} height={rows * CH + TOP - 30} rx="6" class="column" />
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.title {
		font-size: 17px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.head {
		font-size: 14px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.cell {
		fill: #fff;
		stroke: #9aa1ad;
		stroke-width: 1;
	}
	.ring {
		fill: #ffe27a;
		stroke: var(--ink, #222);
		stroke-width: 3;
	}
	.column {
		fill: none;
		stroke: var(--ink, #222);
		stroke-width: 2.5;
		stroke-dasharray: 6 4;
	}
	.num {
		font-family: var(--digits);
		font-size: 18px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
	.num.with-note {
		font-size: 15px;
	}
	.note {
		font-size: 10px;
		font-weight: 700;
		fill: var(--ink, #222);
	}
</style>
