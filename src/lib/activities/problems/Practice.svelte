<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { barModel, storyParts } from '$lib/math/problems';
	import Keypad from '$lib/widgets/Keypad.svelte';
	import { answerOf, modelOptions, questionOptions, type ProblemsProblem } from './activity';
	import BarModel from './BarModel.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: ProblemsProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const t = $derived(storyParts(p.story));
	const c = $derived(answerOf(p));
	const typing = $derived(p.task === 'label' || p.task === 'solve');
	const bars = $derived(p.task === 'label' || (p.task === 'solve' && (support === 'guided' || reveal)));

	let typed = $state('');
	$effect(() => {
		if (typing) answer = typed === '' ? null : Number(typed);
	});
	function key(k: string) {
		if (locked) return;
		if (k === '⌫') typed = typed.slice(0, -1);
		else if (typed.length < 2) typed += k;
	}
	const shown = $derived(reveal ? String(c) : typed);
</script>

<div class="practice">
	<div class="picture">
		<p class="story">
			{t.statement}
			{#if p.task === 'question'}{t.question}{:else}<strong>{t.question}</strong>{/if}
		</p>
		{#if bars}
			<BarModel
				model={barModel(p.story, 'right')}
				blank={p.task === 'label' ? p.blank : null}
				filled={p.task === 'label' && typed !== '' ? Number(typed) : null}
				{reveal}
			/>
		{/if}
		{#if typing}
			{#if support === 'paper'}<div class="note">En tu cuaderno</div>{/if}
			{#if p.task === 'solve'}
				<p class="frame">{t.frame[0]} <span class="box">{shown}</span> {t.frame[1]}</p>
			{:else}
				<p class="frame">Hueco: <span class="box">{shown}</span></p>
			{/if}
		{/if}
	</div>
	{#if p.task === 'question'}
		<div class="options" role="radiogroup" aria-label="La pregunta del problema">
			{#each questionOptions(p) as q, i (i)}
				<button
					class={['btn pick', { picked: answer === i, right: reveal && c === i }]}
					role="radio"
					aria-checked={answer === i}
					disabled={locked}
					onclick={() => (answer = i)}>{q}</button
				>
			{/each}
		</div>
	{:else if p.task === 'model'}
		<div class="options models" role="radiogroup" aria-label="Las barras del problema">
			{#each modelOptions(p) as m, i (i)}
				<button
					class={['btn pick model', { picked: answer === i, right: reveal && c === i }]}
					role="radio"
					aria-checked={answer === i}
					aria-label={i === 0 ? 'Primeras barras' : 'Segundas barras'}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<BarModel model={m} seed={10 * i + 1} reveal={reveal && c === i} />
				</button>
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
		gap: clamp(0.3rem, 2cqi, 1rem);
		flex: 1 1 18rem;
		min-width: 0;
		max-width: 34rem;
	}
	.story {
		margin: 0;
		font-size: clamp(1.05rem, 4.3cqi, 1.4rem);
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
	.models {
		flex-direction: row;
		flex-wrap: wrap;
		flex-basis: 100%;
		max-width: 52rem;
		justify-content: center;
	}
	.pick {
		min-height: 44px;
		font-size: clamp(1rem, 4cqi, 1.25rem);
		text-align: left;
	}
	.model {
		flex: 1 1 16rem;
		max-width: 24rem;
		padding: 0.4rem;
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
		font-size: clamp(1.1rem, 4.5cqi, 1.6rem);
		line-height: 1.3;
		text-align: center;
	}
	.box {
		display: inline-block;
		min-width: 2.4em;
		border-bottom: 3px dashed var(--ink);
		font-family: var(--digits);
		font-weight: 700;
		font-size: 1.3em;
		text-align: center;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.4rem 1rem;
		}
		.entry {
			gap: 0.25rem;
		}
		.picture {
			flex-basis: 14rem;
		}
		.story {
			font-size: 1rem;
			line-height: 1.25;
		}
		.picture :global(svg) {
			max-width: 17rem;
		}
		.frame {
			font-size: 1.1rem;
		}
		.picture {
			gap: 0.2rem;
		}
		.options {
			gap: 0.4rem;
		}
		.models :global(svg) {
			max-width: 15rem;
			margin: 0 auto;
		}
		.pick {
			font-size: 1rem;
			padding-block: 0.2rem;
		}
	}
</style>
