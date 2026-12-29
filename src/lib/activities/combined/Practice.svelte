<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { firstOp, storyParts } from '$lib/math/combined';
	import Keypad from '$lib/widgets/Keypad.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import { answerOf, type CombinedProblem } from './activity';
	import Expr from './Expr.svelte';

	/**
	 * pick: the expression with a button on each operation. step: the same, then a box and a Keypad for its value.
	 * eval: the expression, a box and a Keypad (on guided the first operation is underlined). story: the story
	 * and its two expressions, always without brackets first.
	 */
	let {
		problem: p,
		support,
		answer = $bindable(null),
		work = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: CombinedProblem;
		support: Support;
		answer?: number | null;
		work?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const right = $derived(answerOf(p));
	const story = $derived(p.task === 'story' ? storyParts(p.story) : null);
	const options = $derived(story ? story.options.map((o, i) => ({ label: o, value: i })) : []);

	let typed = $state('');
	$effect(() => {
		if (p.task === 'step' || p.task === 'eval') answer = typed === '' ? null : Number(typed);
	});
	function key(k: string) {
		if (locked) return;
		if (k === '⌫') typed = typed.slice(0, -1);
		else if (typed.length < 3) typed = typed === '0' ? k : typed + k;
	}

	const shown = $derived(reveal ? String(right) : typed);
	let pickedOp = $state<number | null>(null);
	$effect(() => {
		if (p.task === 'pick') answer = pickedOp;
		if (p.task === 'step') work = pickedOp;
	});
	/** The operation underlined: the one picked (the right one once revealed), or on eval the next one when guided. */
	function underOf(): number | null {
		switch (p.task) {
			case 'story':
				return null;
			case 'eval':
				return support === 'guided' || reveal ? firstOp(p.expr) : null;
			default:
				return reveal ? firstOp(p.expr) : pickedOp;
		}
	}
	const under = $derived(underOf());
</script>

<div class="practice">
	<div class="picture">
		{#if story}
			<p class="story">{story.statement} <strong>{story.question}</strong></p>
		{:else if p.task !== 'story'}
			<Expr expr={p.expr} {under} pick={p.task !== 'eval'} bind:picked={pickedOp} locked={locked || reveal} />
			{#if p.task === 'pick'}
				<p class="ask">Toca la operación que va primero.</p>
			{:else}
				{#if support === 'paper'}<div class="note">En tu cuaderno</div>{/if}
				<p class="frame">
					{p.task === 'step' ? 'La operación que va primero da' : 'Resultado:'}
					<span class="box">{shown}</span>
				</p>
			{/if}
		{/if}
	</div>
	{#if story}
		<div class="ops">
			<MultipleChoice {options} bind:answer locked={locked || reveal} tick />
		</div>
	{:else if p.task === 'step' || p.task === 'eval'}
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
		gap: clamp(0.4rem, 2.5cqi, 1rem);
		flex: 1 1 16rem;
		min-width: 0;
		max-width: 36rem;
	}
	.story {
		margin: 0;
		font-size: clamp(1.05rem, 4.3cqi, 1.3rem);
		line-height: 1.3;
		text-align: center;
	}
	.ask {
		margin: 0;
		font-size: 1.1rem;
		text-align: center;
	}
	.ops {
		display: flex;
		flex-direction: column;
		align-items: center;
		flex: 0 1 auto;
	}
	.ops :global(.choices) {
		flex-direction: column;
		gap: 0.75rem;
	}
	.ops :global(.choice) {
		min-height: 56px;
		min-width: 0;
		font-size: clamp(1.3rem, 5cqi, 1.7rem);
		white-space: nowrap;
	}
	.entry {
		flex: 0 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.note {
		color: var(--pencil);
		font-size: 1.2rem;
	}
	.frame {
		margin: 0;
		font-size: clamp(1.05rem, 4.3cqi, 1.4rem);
		text-align: center;
	}
	.box {
		display: inline-block;
		vertical-align: baseline;
		min-width: 2.6em;
		min-height: 1.2em;
		line-height: 1.2;
		padding: 0 0.3em;
		border-bottom: 3px dashed var(--ink);
		font-family: var(--digits);
		font-weight: 700;
		font-size: 1.2em;
		text-align: center;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.4rem 1rem;
		}
		.picture {
			flex-basis: 14rem;
			gap: 0.3rem;
		}
		.story,
		.frame {
			font-size: 1rem;
			line-height: 1.25;
		}
		.ops :global(.choice) {
			min-height: 48px;
			font-size: 1.3rem;
		}
	}
</style>
