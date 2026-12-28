<script lang="ts">
	import { WEEKDAYS } from '$lib/math/calendar';

	/** The days of the week in order, lunes first; the first `shown` are visible. `marks` rings a day and writes a word under it. */
	let { shown = 7, marks = {} }: { shown?: number; marks?: Record<number, string> } = $props();
</script>

<ol class="week" aria-label="Días de la semana">
	{#each WEEKDAYS as d, i (d)}
		<li class={['day', { hidden: i >= shown, marked: i in marks }]}>
			<span class="name">{d}</span>
			{#if marks[i]}<span class="mark">{marks[i]}</span>{/if}
		</li>
	{/each}
</ol>

<style>
	.week {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 4.1rem));
		justify-content: center;
		gap: 0.35rem;
		margin: 0;
		padding: 0;
		list-style: none;
		width: min(100%, 17.5rem);
	}
	.day {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: clamp(2rem, 7vh, 2.6rem);
		padding: 0.2rem 0.3rem;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 0.6rem;
		box-sizing: border-box;
		font-size: clamp(0.75rem, 1.9cqi, 1rem);
	}
	.hidden {
		visibility: hidden;
	}
	.marked {
		border-width: 4px;
		background: #ffe27a;
	}
	.mark {
		font-size: 0.85em;
		font-weight: 700;
	}
	/* Short landscape phones: the whole week in one row. */
	@media (max-height: 500px) {
		.week {
			grid-template-columns: repeat(7, minmax(0, 4.1rem));
			width: min(100%, 30rem);
		}
	}
</style>
