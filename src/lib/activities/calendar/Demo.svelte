<script lang="ts">
	import { speak } from '$lib/theme/narration';
	import { daysInMonth, MONTHS, SEASONS, weekday, WEEKDAYS, wrap7 } from '$lib/math/calendar';
	import { dayWord, type CalendarDemo } from './activity';
	import CalendarGrid from './CalendarGrid.svelte';
	import MonthStrip from './MonthStrip.svelte';
	import Seasons from './Seasons.svelte';
	import WeekStrip from './WeekStrip.svelte';

	let { widget, ondone }: { widget: CalendarDemo; ondone: () => void } = $props();

	let shown = $state(0);

	const dates = $derived(
		widget.type === 'grid-count'
			? Array.from({ length: daysInMonth(widget.year, widget.month) }, (_, i) => i + 1).filter(
					(d) => weekday(widget.year, widget.month, d) === widget.day
				)
			: []
	);
	const total = $derived.by(() => {
		switch (widget.type) {
			case 'week':
				return 7;
			case 'today':
				return 3;
			case 'months':
				return 12;
			case 'seasons':
				return 4;
			case 'grid-count':
				return dates.length;
			case 'grid-jump':
				return widget.shift;
		}
	});
	const done = $derived(shown >= total);
	const countNotes = $derived(Object.fromEntries(dates.slice(0, shown).map((d, i) => [d, String(i + 1)])));
	const jumps = $derived(widget.type === 'grid-jump' ? Array.from({ length: shown }, (_, i) => (widget.type === 'grid-jump' ? widget.date : 0) + i + 1) : []);

	const todayWord = (shift: number) => dayWord(shift) ?? 'hoy';
	const todayMarks = $derived.by(() => {
		if (widget.type !== 'today') return {};
		const marks: Record<number, string> = {};
		const order = [0, -1, 1];
		for (let i = 0; i < shown; i++) marks[wrap7(widget.today + order[i])] = todayWord(order[i]);
		return marks;
	});

	function said(): string {
		switch (widget.type) {
			case 'week':
				return WEEKDAYS[shown - 1];
			case 'today': {
				const o = [0, -1, 1][shown - 1];
				return `${todayWord(o)}, ${WEEKDAYS[wrap7(widget.today + o)]}`;
			}
			case 'months':
				return MONTHS[shown - 1];
			case 'seasons':
				return SEASONS[shown - 1].name;
			case 'grid-count':
				return String(shown);
			case 'grid-jump':
				return String(shown);
		}
	}

	function more() {
		if (done) return;
		shown += 1;
		speak(said());
		if (shown >= total) ondone();
	}
</script>

<div class="col">
	{#if widget.type === 'week'}
		<WeekStrip {shown} />
	{:else if widget.type === 'today'}
		<WeekStrip marks={todayMarks} />
	{:else if widget.type === 'months'}
		<MonthStrip {shown} year={widget.year} wide />
	{:else if widget.type === 'seasons'}
		<Seasons {shown} />
	{:else if widget.type === 'grid-count'}
		<div class="grid">
			<CalendarGrid year={widget.year} month={widget.month} rings={dates.slice(0, shown)} notes={countNotes} column={widget.day} />
		</div>
	{:else if widget.type === 'grid-jump'}
		<div class="grid">
			<CalendarGrid
				year={widget.year}
				month={widget.month}
				rings={[widget.date, ...jumps]}
				notes={{ [widget.date]: 'hoy', ...Object.fromEntries(jumps.map((d, i) => [d, String(i + 1)])) }}
			/>
		</div>
	{/if}
	<button class="btn primary" disabled={done} onclick={more}>Siguiente</button>
</div>

<style>
	/* The button sits beside the picture when there is room, so Continuar stays on screen on short screens. */
	.col {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
	}
	.col .btn {
		font-size: 1.4rem;
		padding: 0.5rem 2rem;
		min-height: 44px;
	}
	.grid {
		/* Half the stage, beside the answer, and capped by its height (the calendar is about 0.8 as tall as it is wide). */
		width: min(19rem, 52cqi, 115cqb);
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 1rem;
		padding: 0.3rem 0.5rem;
		box-sizing: border-box;
	}
	@media (max-height: 500px) {
		.grid {
			width: min(46cqi, 115cqb);
		}
	}
	/* Phones held upright: the calendar has the whole width to itself. */
	@media (orientation: portrait) and (max-width: 600px) {
		.grid {
			width: min(92cqi, 115cqb);
		}
	}
</style>
