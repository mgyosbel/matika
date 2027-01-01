<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { digital, handsOf, type ClockTime } from '$lib/math/clock';
	import type { DurationProblem } from '$lib/math/duration';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import ClockFace from '../clock/ClockFace.svelte';
	import { convertText, options, question } from './activity';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		locked = false
	}: { problem: DurationProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
	const choices = $derived(options(p));
	/** The clocks to read: the start and end of an elapsed time, or the one known time. */
	const clocks = $derived.by((): { time: ClockTime; label: string }[] => {
		if (p.type === 'elapsed')
			return [
				{ time: p.from, label: 'Empieza' },
				{ time: p.to, label: 'Termina' }
			];
		if (p.type === 'end') return [{ time: p.from, label: 'Empieza' }];
		if (p.type === 'start') return [{ time: p.to, label: 'Termina' }];
		return [];
	});
	const two = $derived(clocks.length === 2);
</script>

<div class={['practice duration', { two }]}>
	{#if clocks.length}
		<div class="clocks">
			{#each clocks as c (c.label)}
				<figure>
					<figcaption>{c.label}</figcaption>
					<ClockFace
						hands={handsOf(c.time)}
						{guided}
						size={two ? 'var(--clock2, min(12rem, 22cqi, 50cqb))' : 'var(--clock1, min(15rem, 32cqi, 60cqb))'}
						label="reloj: {digital(c.time)}"
					/>
					<span class="lcd" aria-label="reloj digital">{digital(c.time)}</span>
				</figure>
			{/each}
		</div>
	{/if}
	<div class="main">
		<p class="ask">{question(p)}</p>
		{#if choices}
			{#if note}<p class="note">{note}</p>{/if}
			<div class={['options', { times: p.type === 'end' || p.type === 'start' }]}>
				<MultipleChoice options={choices} bind:answer {locked} tick />
			</div>
		{:else if p.type === 'convert'}
			<NumberEntry {note} text={convertText(p)} maxLength={3} bind:answer {locked} />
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
	.clocks {
		display: flex;
		gap: 0.5rem 1rem;
		justify-content: center;
		flex: 0 0 auto;
		max-width: 100%;
	}
	figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	figcaption {
		font-size: 1rem;
		font-weight: 700;
	}
	.main {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		flex: 1 1 0;
		min-width: min(100%, 14rem);
		max-width: 100%;
	}
	.ask,
	.note {
		margin: 0;
		text-align: center;
	}
	.ask {
		font-size: clamp(1.1rem, 3cqi, 1.35rem);
	}
	.options :global(.choices) {
		flex-direction: column;
		align-items: stretch;
		gap: 0.5rem;
	}
	.options :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.1rem, 3cqi, 1.35rem);
		min-height: 44px;
		min-width: 44px;
		padding: 0.4rem 0.9rem;
	}
	.options.times :global(.choice) {
		font-family: var(--digits, monospace);
		font-weight: 700;
	}
	.lcd {
		font-family: var(--digits, monospace);
		font-weight: 700;
		background: #263238;
		color: #b9f6ca;
		border-radius: 10px;
		padding: 0.1rem 0.7rem;
		font-size: clamp(1.1rem, 3cqi, 1.5rem);
	}
	/* Upright phones: the clocks go above the question, smaller, by the stage's height. */
	@media (orientation: portrait) and (max-width: 600px) {
		.practice {
			--clock2: min(8rem, 36cqi, 22cqb);
			--clock1: min(10rem, 50cqi, 28cqb);
		}
	}
	@media (max-height: 500px) {
		.practice {
			--clock2: min(7rem, 18cqi, 40cqb);
			--clock1: min(9rem, 24cqi, 50cqb);
		}
		.main {
			min-width: 0;
		}
		.ask {
			font-size: 1.05rem;
		}
	}
</style>
