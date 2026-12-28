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
		width: min(17rem, 92cqi);
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 1rem;
		padding: 0.3rem 0.5rem;
		box-sizing: border-box;
	}
	/* Upright phones: the calendar fills the width. */
	@media (orientation: portrait) {
		.grid {
			width: min(24rem, 92cqi);
		}
	}
	/* Sideways phones: as tall as fits beside the answer. */
	@media (max-height: 500px) {
		.grid {
			width: min(19rem, 66vh);
		}
	}
</style>
