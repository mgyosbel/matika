<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { midOf, twoStepParts } from '$lib/math/two-step';
	import Keypad from '$lib/widgets/Keypad.svelte';
	import { answerOf, hiddenOptions, type TwoStepProblem } from './activity';
	import TwoBars from './TwoBars.svelte';

	/**
	 * A two-step story (S10). hidden: pick the question to answer first. steps: two answer sentences, step 1 (the
	 * work) and step 2 (the answer), one Keypad; tapping a box picks where the keys write. two: one sentence.
	 */
	let {
		problem: p,
		support,
		answer = $bindable(null),
		work = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: TwoStepProblem;
		support: Support;
		answer?: number | null;
		work?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const t = $derived(twoStepParts(p.story));
	const c = $derived(answerOf(p));
	const bars = $derived(p.task !== 'hidden' && (support === 'guided' || reveal));

	let typed = $state({ mid: '', ans: '' });
	let active = $state<'mid' | 'ans'>('mid');
	$effect(() => {
		if (p.task === 'hidden') return;
		answer = typed.ans === '' ? null : Number(typed.ans);
		if (p.task === 'steps') work = typed.mid === '' ? null : Number(typed.mid);
	});
	function key(k: string) {
		if (locked) return;
		const at = p.task === 'steps' ? active : 'ans';
		if (k === '⌫') typed[at] = typed[at].slice(0, -1);
		else if (typed[at].length < 2) typed[at] += k;
		if (at === 'mid' && typed.mid.length === 2) active = 'ans';
	}
	const shownMid = $derived(reveal ? String(midOf(p.story)) : typed.mid);
	const shownAns = $derived(reveal ? String(c) : typed.ans);
	const midForBars = $derived(p.task === 'steps' && typed.mid !== '' ? Number(typed.mid) : null);
</script>

<div class="practice">
	<div class="picture">
		<p class="story">
			{t.statement}
			{#if p.task === 'hidden'}{t.question}{:else}<strong>{t.question}</strong>{/if}
		</p>
		{#if bars}
			<TwoBars story={p.story} mid={midForBars} {reveal} />
		{/if}
		{#if p.task !== 'hidden'}
			{#if support === 'paper'}<div class="note">En tu cuaderno</div>{/if}
			{#if p.task === 'steps'}
				<p class="frame">
					<span class="step">Paso 1.</span>
					{t.midFrame[0]}
					<button
						class={['box', { active: active === 'mid' && !locked }]}
						aria-label="Hueco del paso 1"
						aria-pressed={active === 'mid'}
						disabled={locked}
						onclick={() => (active = 'mid')}>{shownMid}</button
					>
					{t.midFrame[1]}
				</p>
				<p class="frame">
					<span class="step">Paso 2.</span>
					{t.frame[0]}
					<button
						class={['box', { active: active === 'ans' && !locked }]}
						aria-label="Hueco del paso 2"
						aria-pressed={active === 'ans'}
						disabled={locked}
						onclick={() => (active = 'ans')}>{shownAns}</button
					>
					{t.frame[1]}
				</p>
			{:else}
				<p class="frame">{t.frame[0]} <span class="box static">{shownAns}</span> {t.frame[1]}</p>
			{/if}
		{/if}
	</div>
	{#if p.task === 'hidden'}
		<div class="options" role="radiogroup" aria-label="Lo que hay que averiguar primero">
			{#each hiddenOptions(p) as q, i (i)}
				<button
					class={['btn pick', { picked: answer === i, right: reveal && c === i }]}
					role="radio"
					aria-checked={answer === i}
					disabled={locked}
					onclick={() => (answer = i)}>{q}</button
				>
			{/each}
		</div>
	{:else}
		<div class="entry">
			{#if !locked}<Keypad onkey={key} />{/if}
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
		gap: clamp(0.3rem, 1.5cqi, 0.8rem);
		flex: 1 1 18rem;
		min-width: 0;
		max-width: 40rem;
	}
	.story {
		margin: 0;
		font-size: clamp(1.05rem, 4.3cqi, 1.3rem);
		line-height: 1.3;
		text-align: center;
	}
	.options {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		flex: 1 1 18rem;
		max-width: 30rem;
	}
	.pick {
		min-height: 44px;
		font-size: clamp(1rem, 4cqi, 1.25rem);
		text-align: left;
	}
	.picked {
		background: #ffe27a;
		outline: 3px solid var(--ink);
	}
	.right {
		outline: 3px dashed var(--ink);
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
		line-height: 1.3;
		text-align: center;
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
		font-size: 1.25em;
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
		.options {
			gap: 0.4rem;
		}
		.pick {
			font-size: 1rem;
			padding-block: 0.2rem;
		}
	}
</style>
