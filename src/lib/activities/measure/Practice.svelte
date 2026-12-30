<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, type MeasureProblem } from '$lib/math/measure';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { options, question } from './activity';
	import Picture from './Picture.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: MeasureProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const choices = $derived(options(p));
	const c = $derived(answerOf(p));
</script>

<div class={['practice', { compact }]}>
	<div class="side">
		<Picture problem={p} guided={support === 'guided'} {compact} />
		<p class="ask">{question(p)}</p>
	</div>
	{#if choices}
		<div class="options" role="radiogroup" aria-label={question(p)}>
			{#if note}<p class="note">{note}</p>{/if}
			{#each choices as label, i (i)}
				<button
					class={['btn pick', { picked: answer === i, right: reveal && c === i }]}
					role="radio"
					aria-checked={answer === i}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					{label}
				</button>
			{/each}
		</div>
	{:else}
		<NumberEntry {note} text="" maxLength={2} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1.25rem 2rem;
		width: 100%;
	}
	.practice.compact {
		gap: 0.75rem;
	}
	.compact .side {
		flex-basis: 17rem;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		flex: 0 1 19rem;
		min-width: 0;
	}
	.ask {
		margin: 0;
		font-size: 1.35rem;
		text-align: center;
	}
	.options {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.75rem;
	}
	.note {
		width: 100%;
		margin: 0;
		text-align: center;
	}
	.pick {
		min-height: 44px;
		min-width: 44px;
		font-size: 1.25rem;
		padding: 0.5rem 1rem;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	.right {
		outline: 4px solid var(--good);
	}
</style>
