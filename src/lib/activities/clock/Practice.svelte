<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { digital, handsOf, sameHands, type ClockProblem, type Hands } from '$lib/math/clock';
	import { options, question } from './activity';
	import ClockFace from './ClockFace.svelte';
	import HandPicker from './HandPicker.svelte';
	import SetClock from './SetClock.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: ClockProblem; support: Support; answer?: Hands | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided' || reveal);
	const choices = $derived(options(p));
	const right = $derived(handsOf(p.time));
	let which = $state<'hour' | 'minute'>('hour');
</script>

<div class="practice clock-step" class:faces={p.type === 'pick'} class:setting={p.type === 'set'}>
	{#if p.type === 'read' || p.type === 'digital'}
		<div class="side">
			<ClockFace hands={right} {guided} fives={guided && !!p.fives} size="var(--read-clock, min(17rem, 44cqi, 84cqb))" />
		</div>
	{:else if p.type === 'set'}
		<div class="side">
			<SetClock bind:answer {which} reveal={reveal ? right : undefined} {guided} {locked} />
		</div>
	{/if}
	<div class="main">
		<p class="ask">{question(p)}</p>
		{#if (p.type === 'set' || p.type === 'pick') && p.show === 'digital'}
			<span class="lcd" aria-label="reloj digital">{digital(p.time)}</span>
		{/if}
		{#if note}<p class="note">{note}</p>{/if}
		{#if p.type === 'set'}
			<HandPicker bind:which {locked} />
		{/if}
		{#if choices}
			<div class="choices" role="radiogroup">
				{#each choices as o, i (i)}
					<button
						class="btn choice"
						class:lcd={p.type === 'digital'}
						class:face={p.type === 'pick'}
						class:picked={answer !== null && sameHands(answer, o.hands)}
						role="radio"
						aria-checked={answer !== null && sameHands(answer, o.hands)}
						aria-label={o.label ?? `reloj ${i + 1}`}
						disabled={locked}
						onclick={() => (answer = o.hands)}
					>
						{#if o.label}{o.label}{:else}<ClockFace hands={o.hands} size="var(--face, min(11rem, 27cqi, 58cqb))" label="reloj {i + 1}" />{/if}
						{#if answer !== null && sameHands(answer, o.hands)}<span class="tick" aria-hidden="true">&#x2713;&#xFE0E;</span>{/if}
					</button>
				{/each}
			</div>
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
		justify-content: center;
		flex: 0 0 auto;
		min-width: 0;
		max-width: 100%;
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
		font-size: clamp(1.15rem, 3cqi, 1.4rem);
	}
	.choices {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.5rem;
	}
	.faces .choices {
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: center;
	}
	.choice {
		font-family: inherit;
		font-size: clamp(1.1rem, 3cqi, 1.35rem);
		min-height: 44px;
		min-width: 44px;
		padding: 0.4rem 0.9rem;
	}
	.choice.face {
		padding: 0.25rem;
		border-radius: 50%;
	}
	.lcd {
		font-family: var(--digits, monospace);
		font-weight: 700;
		letter-spacing: 0.05em;
		background: #263238;
		color: #b9f6ca;
		border-radius: 10px;
		padding: 0.2rem 0.9rem;
		font-size: clamp(1.4rem, 4cqi, 2rem);
	}
	.choice.lcd {
		border: 4px solid transparent;
	}
	.choice.lcd.picked {
		border-color: #ffe27a;
		background: #263238;
	}
	/* Picked shows by more than colour: a thick border, bold words and a tick. */
	.picked {
		background: #ffe27a;
		border-width: 4px;
		font-weight: 700;
	}
	.choice {
		position: relative;
	}
	.tick {
		margin-left: 0.4rem;
		font-family: inherit;
		font-weight: 700;
		color: var(--ink, #222);
	}
	.lcd .tick {
		color: #ffe27a;
	}
	.face .tick {
		position: absolute;
		top: -0.2rem;
		right: -0.2rem;
		margin: 0;
		background: #ffe27a;
		border: 2px solid var(--ink, #222);
		border-radius: 50%;
		width: 1.8rem;
		height: 1.8rem;
		line-height: 1.6rem;
		text-align: center;
	}
	/* Upright phones: the clock to read fills the width; to set one, the question comes first. */
	@media (orientation: portrait) and (max-width: 600px) {
		.setting .main {
			order: -1;
		}
		.practice {
			--read-clock: min(17rem, 72cqi, 40cqb);
			--set-clock: max(240px, min(19rem, 50cqb));
			--face: min(10rem, 40cqi, 26cqb);
		}
	}
	/* Short landscape phones: smaller words, so the clock and the answers fit side by side. */
	@media (max-height: 500px) {
		.main {
			min-width: 0;
		}
		.ask {
			font-size: 1.05rem;
		}
	}
</style>
