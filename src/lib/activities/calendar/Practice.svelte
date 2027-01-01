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
</script>

<div class="practice calendar">
	<div class="side">
		<Picture problem={p} {guided} />
	</div>
	<div class="main">
		<p class="ask">{question(p)}</p>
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
		gap: 0.6rem clamp(0.75rem, 2.5cqi, 2rem);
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
	/* The words before the box are longer than a sum, so a smaller box line keeps the Keypad beside it. */
	.practice :global(.sum) {
		font-size: clamp(1.3rem, 3.2cqi, 1.6rem);
	}
	.calendar .main {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		flex: 1 1 0;
		min-width: min(100%, 15rem);
		max-width: 100%;
	}
	.calendar .side {
		flex: 0 0 auto;
	}
	.calendar .ask {
		flex: none;
		max-width: 22rem;
	}
	/* Short landscape phones: picture and answer stay side by side, so the answer column may be narrow. */
	@media (max-height: 500px) {
		.calendar .main {
			min-width: 0;
		}
		.calendar .ask {
			font-size: 1.05rem;
		}
	}
	/* Upright phones: the calendar fills the width. */
	@media (orientation: portrait) and (max-width: 600px) {
		.calendar .side {
			flex: 1 0 100%;
			max-width: none;
		}
	}
</style>
