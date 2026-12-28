<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { exprText } from '$lib/math/groups';
	import type { TablesProblem } from '$lib/math/tables';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { entryText, guideCaption, pictureOf, questionOf, verdictOf } from './activity';
	import Rows from './Rows.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: TablesProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const picture = $derived(pictureOf(p));
	const options = $derived(
		p.type === 'pattern'
			? p.options.map((o, i) => ({ label: String(o), value: i }))
			: p.type === 'turn'
				? p.options.map((o, i) => ({ label: exprText(o), value: i }))
				: []
	);
	const caption = $derived(support === 'guided' ? guideCaption(p) : '');
</script>

<div class="practice">
	<div class="picture">
		{#if picture}<Rows {picture} />{/if}
		{#if caption}<p class="caption">{caption}</p>{/if}
		<p class="question">{questionOf(p).replace(/ × /g, '\u00a0×\u00a0')}</p>
		{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
	</div>

	{#if p.type === 'product' || p.type === 'missing' || p.type === 'strategy'}
		<NumberEntry {note} text={entryText(p)} maxLength={p.type === 'missing' ? 2 : 3} bind:answer {locked} />
	{:else}
		<div class="choice">
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice {options} bind:answer {locked} tick />
		</div>
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 2rem;
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		flex: 1 1 16rem;
		min-width: 0;
		max-width: 34rem;
	}
	.question {
		margin: 0;
		font-size: clamp(1.15rem, 4.5cqi, 1.6rem);
		font-weight: 700;
		line-height: 1.3;
		text-align: center;
	}
	.caption,
	.note,
	.verdict {
		margin: 0;
		color: var(--pencil);
		font-size: 1.15rem;
		text-align: center;
	}
	.choice {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}
	/* «10 × 4» stays on one line on short phones. */
	.choice :global(button) {
		white-space: nowrap;
	}
</style>
