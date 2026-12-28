<script lang="ts">
	import type { CalendarProblem } from '$lib/math/calendar';
	import CalendarGrid from './CalendarGrid.svelte';
	import MonthStrip from './MonthStrip.svelte';
	import Seasons from './Seasons.svelte';
	import WeekStrip from './WeekStrip.svelte';

	/** The picture of a problem: a calendar for calendar problems, and on Guided Steps the week, the months or the seasons. */
	let { problem: p, guided }: { problem: CalendarProblem; guided: boolean } = $props();
</script>

{#if p.type === 'grid-weekday' || p.type === 'grid-count' || p.type === 'date-shift'}
	<div class="grid">
		<CalendarGrid
			year={p.year}
			month={p.month}
			rings={p.type === 'grid-weekday' && guided ? [p.date] : p.type === 'date-shift' ? [p.date] : []}
			notes={p.type === 'date-shift' ? { [p.date]: 'hoy' } : {}}
			column={p.type === 'grid-count' && guided ? p.day : null}
		/>
	</div>
{:else if guided}
	{#if p.type === 'weekday'}
		<WeekStrip marks={{ [p.from]: p.today ? 'hoy' : '' }} />
	{:else if p.type === 'week-position'}
		<WeekStrip />
	{:else if p.type === 'month-shift'}
		<MonthStrip mark={p.month} />
	{:else if p.type === 'month-position'}
		<MonthStrip />
	{:else if p.type === 'season'}
		<Seasons />
	{/if}
{/if}

<style>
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
