<script lang="ts">
	import { daysInMonth, MONTHS } from '$lib/math/calendar';

	/** The months in order, enero first; the first `shown` are visible. `year` writes each month's days under it; `mark` rings one month. */
	let {
		shown = 12,
		year = null,
		mark = null,
		wide = false
	}: { shown?: number; year?: number | null; mark?: number | null; /** Two rows of six where there is room. */ wide?: boolean } = $props();
</script>

<ol class={['months', { wide }]} aria-label="Meses del año">
	{#each MONTHS as m, i (m)}
		<li class={['month', { hidden: i >= shown, marked: mark === i + 1 }]}>
			<span>{m}</span>
			{#if year !== null}<span class="days">{daysInMonth(year, i + 1)} días</span>{/if}
		</li>
	{/each}
</ol>

<style>
	.months {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 5.4rem));
		justify-content: center;
		gap: 0.3rem;
		width: min(17.5rem, 92cqi);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.wide {
		grid-template-columns: repeat(auto-fit, minmax(5rem, 1fr));
		width: min(32rem, 92cqi);
	}
	.month {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.15rem 0.2rem;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 0.6rem;
		font-size: clamp(0.75rem, 1.9cqi, 1rem);
	}
	.days {
		font-family: var(--digits);
		font-weight: 700;
		font-size: 0.9em;
	}
	.hidden {
		visibility: hidden;
	}
	.marked {
		border-width: 4px;
		background: #ffe27a;
	}
</style>
