<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import type { CalendarProblem } from '$lib/math/calendar';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { entryText, options, question } from './activity';
	import Picture from './Picture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: CalendarProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const choices = $derived(options(p));
	const guided = $derived(support === 'guided' || reveal);
	/** Calendar problems put the question beside the calendar, over the answer, so the calendar can be big on phones. */
	const isGrid = $derived(p.type === 'grid-weekday' || p.type === 'grid-count' || p.type === 'date-shift');
</script>

<div class={['practice', { calendar: isGrid }]}>
	{#if !isGrid}<p class="ask">{question(p)}</p>{/if}
	<div class="side">
		<Picture problem={p} {guided} />
	</div>
	<div class="main">
	{#if isGrid}<p class="ask">{question(p)}</p>{/if}
	{#if choices}
		<div class="answers">
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice options={choices} bind:answer {locked} />
		</div>
	{:else}
		<NumberEntry {note} text={entryText(p)} maxLength={2} bind:answer {locked} />
	{/if}
	</div>
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.3rem, 1.5vh, 1rem) clamp(0.75rem, 2.5cqi, 2rem);
		width: 100%;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 0 1 auto;
		min-width: 0;
		max-width: 26rem;
	}
	.ask {
		margin: 0;
		font-size: clamp(1.15rem, 3cqi, 1.4rem);
		text-align: center;
		flex: 1 0 100%;
	}
	/* Nothing to show beside the answer on Independent Steps without a calendar. */
	.side:empty {
		display: none;
	}
	.answers {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 0 1 auto;
		max-width: 100%;
	}
	/* Two options to a row, so they sit beside the picture. */
	.side:not(:empty) + .main > .answers {
		max-width: min(100%, 15rem);
	}
	/* Short landscape phones: the day, month and season strips take the whole row, so the options go in one row under them. */
	@media (max-height: 500px) {
		.side:has(:global(.week, .months, .seasons)) + .main > .answers {
			max-width: 100%;
		}
	}
	/* The words before the box are long: smaller than a sum, so the Keypad still fits beside the picture. */
	@media (min-height: 501px) {
		.practice :global(.sum) {
			font-size: clamp(1.3rem, 4cqi, 2rem);
		}
	}
	.note {
		margin: 0;
	}
	.answers :global(.choices) {
		gap: 0.5rem;
	}
	.answers :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.1rem, 3cqi, 1.4rem);
		min-width: 6.5rem;
		min-height: 44px;
		padding: 0.4rem 0.8rem;
	}
	.main {
		display: contents;
	}
	.calendar .main {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.3rem, 1.5vh, 0.75rem);
		/* Takes the width left beside the calendar, so the card can sit beside the Keypad. */
		flex: 1 1 0;
		min-width: min(100%, 15rem);
		max-width: 100%;
	}
	@media (max-height: 500px) {
		.calendar .ask {
			max-width: none;
			font-size: 1.05rem;
		}
	}
	.calendar .ask {
		flex: none;
		max-width: 22rem;
	}
	/* A smaller card on calendar Steps, so it fits beside the Keypad next to the calendar. */
	.calendar :global(.sum) {
		font-size: clamp(1.3rem, 3.2cqi, 1.5rem);
	}
	.calendar :global(.paper) {
		column-gap: 1rem;
	}
	/* A two-row Keypad on calendar Steps leaves room for a big calendar. */
	.calendar :global(.pad) {
		grid-template-columns: repeat(6, 48px);
		gap: 6px;
	}
	.calendar :global(.key) {
		height: 48px;
	}
	@media (max-height: 500px) {
		.calendar :global(.pad) {
			grid-template-columns: repeat(6, 44px);
			gap: 4px;
		}
		.calendar :global(.key) {
			height: 44px;
		}
	}
	/* Upright phones: the calendar fills the width, and a two-row Keypad leaves room for it. */
	@media (orientation: portrait) and (max-width: 600px) {
		.calendar .side {
			flex: 1 0 100%;
			max-width: none;
		}
	}
</style>
