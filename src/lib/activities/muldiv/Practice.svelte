<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { mulDivModel, mulDivParts, OP_OPTIONS, OP_SIGN, twoMid, twoParts } from '$lib/math/muldiv';
	import { canGoOn, EMPTY_ENTRY, entryKey } from '$lib/activities/problems/entry';
	import Keypad from '$lib/widgets/Keypad.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import { answerOf, isTwo, type MulDivProblem } from './activity';
	import Bars from './Bars.svelte';
	import TwoBars from './TwoBars.svelte';

	/**
	 * op: the story, its bars and the four signs. solve: the story, its bars on guided, an answer sentence and a
	 * Keypad. steps: two answer sentences (step 1, the work, and step 2) and one Keypad, as in S10; whole: one.
	 */
	let {
		problem: p,
		support,
		answer = $bindable(null),
		work = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: MulDivProblem;
		support: Support;
		answer?: number | null;
		work?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const t = $derived(isTwo(p) ? twoParts(p.story) : mulDivParts(p.story));
	const c = $derived(answerOf(p));
	const bars = $derived(p.task === 'op' || ((p.task === 'solve' || p.task === 'steps') && (support === 'guided' || reveal)));
	const OPTIONS = OP_OPTIONS.map((o, i) => ({ label: OP_SIGN[o], value: i }));

	let typed = $state(EMPTY_ENTRY);
	$effect(() => {
		if (p.task === 'op') return;
		answer = typed.ans === '' ? null : Number(typed.ans);
		if (p.task === 'steps') work = typed.mid === '' ? null : Number(typed.mid);
	});
	function key(k: string) {
		if (!locked) typed = entryKey(p.task === 'steps' ? typed : { ...typed, active: 'ans' }, k);
	}
	const shownMid = $derived(reveal && isTwo(p) ? String(twoMid(p.story)) : typed.mid);
	const shownAns = $derived(reveal ? String(c) : typed.ans);
</script>

<div class="practice">
	<div class="picture">
		<p class="story">{t.statement} <strong>{t.question}</strong></p>
		{#if bars}
			{#if isTwo(p)}
				<TwoBars story={p.story} mid={typed.mid === '' ? null : Number(typed.mid)} {reveal} />
			{:else}
				<Bars model={mulDivModel(p.story)} reveal={reveal && p.task === 'solve'} />
			{/if}
		{/if}
		{#if p.task !== 'op'}
			{#if support === 'paper'}<div class="note">En tu cuaderno</div>{/if}
			{#if p.task === 'steps' && isTwo(p)}
				{@const tt = twoParts(p.story)}
				<p class="frame">
					<span class="step">Paso 1.</span>
					{tt.midFrame[0]}
					<button
						class={['box', { active: typed.active === 'mid' && !locked }]}
						aria-label="Hueco del paso 1"
						aria-pressed={typed.active === 'mid'}
						disabled={locked}
						onclick={() => key('mid')}
					>
						{shownMid}
					</button>
					{tt.midFrame[1]}
				</p>
				<p class="frame">
					<span class="step">Paso 2.</span>
					{t.frame[0]}
					<button
						class={['box', { active: typed.active === 'ans' && !locked }]}
						aria-label="Hueco del paso 2"
						aria-pressed={typed.active === 'ans'}
						disabled={locked}
						onclick={() => key('ans')}
					>
						{shownAns}
					</button>
					{t.frame[1]}
				</p>
			{:else}
				<p class="frame">{t.frame[0]} <span class="box static">{shownAns}</span> {t.frame[1]}</p>
			{/if}
		{/if}
	</div>
	{#if p.task === 'op'}
		<div class="ops">
			<p class="ask">Elige la operación</p>
			<MultipleChoice options={OPTIONS} bind:answer locked={locked || reveal} tick />
		</div>
	{:else}
		<div class="entry">
			{#if !locked}<Keypad onkey={key} />{/if}
			{#if p.task === 'steps' && canGoOn(typed) && !locked}
				<button class="btn go" onclick={() => key('next')}>Siguiente paso</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 3cqi, 1.5rem) 2rem;
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.3rem, 2cqi, 0.8rem);
		flex: 1 1 18rem;
		min-width: 0;
		max-width: 36rem;
	}
	.picture :global(svg) {
		max-height: 42cqb;
	}
	.story {
		margin: 0;
		font-size: clamp(1.05rem, 4.3cqi, 1.3rem);
		line-height: 1.3;
		text-align: center;
	}
	.ops {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 0 1 auto;
	}
	.ask {
		margin: 0;
		font-size: 1.1rem;
		text-align: center;
	}
	.ops :global(.choices) {
		display: grid;
		grid-template-columns: repeat(2, auto);
		gap: 0.75rem;
	}
	.ops :global(.choice) {
		min-width: 2.4em;
		min-height: 64px;
	}
	.entry {
		flex: 0 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	.note {
		color: var(--pencil);
		font-size: 1.2rem;
	}
	.frame {
		margin: 0;
		font-size: clamp(1.05rem, 4.3cqi, 1.4rem);
		line-height: 1.25;
		text-align: center;
	}
	.go {
		min-height: 44px;
		font-size: 1rem;
		padding-block: 0.2rem;
	}
	.step {
		font-weight: 700;
	}
	.box {
		display: inline-block;
		vertical-align: middle;
		min-width: 2.6em;
		padding: 0 0.3em;
		background: none;
		border: none;
		border-bottom: 3px dashed var(--ink);
		color: inherit;
		font-family: var(--digits);
		font-weight: 700;
		font-size: 1.2em;
		text-align: center;
	}
	.static {
		vertical-align: baseline;
		min-height: 1.2em;
		line-height: 1.2;
	}
	button.box {
		min-height: 44px;
		border: 3px dashed var(--ink);
		border-radius: 8px;
		cursor: pointer;
	}
	/* The box the keys write in: solid and thicker, not only a colour. */
	button.box.active {
		border: 4px solid var(--ink);
		background: #fff6cc;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.4rem 1rem;
		}
		.picture {
			flex-basis: 14rem;
			gap: 0.2rem;
		}
		.story {
			font-size: 1rem;
			line-height: 1.25;
		}
		.frame {
			font-size: 1rem;
			line-height: 1.3;
		}
		.ops :global(.choice) {
			min-height: 48px;
			font-size: 1.6rem;
		}
	}
</style>
