<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { EQUAL, exprText, groupsWord, NOT_EQUAL, type GroupsProblem } from '$lib/math/groups';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { entryText, pictureOf, questionOf, verdictOf } from './activity';
	import Groups from './Groups.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: GroupsProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const picture = $derived(pictureOf(p));
	const options = $derived(
		p.type === 'equal'
			? [
					{ label: 'Sí, son iguales', value: EQUAL },
					{ label: 'No, no son iguales', value: NOT_EQUAL }
				]
			: p.type === 'expression'
				? p.options.map((o, i) => ({ label: exprText(o), value: i }))
				: []
	);
	const caption = $derived(
		support === 'guided' && p.type === 'total' && p.ask !== 'draw' && p.ask !== 'word'
			? `${p.item === 'silla' ? `${p.groups} filas de ${p.size}` : groupsWord(p.groups, p.size)}: cuenta de ${p.size} en ${p.size}.`
			: ''
	);
</script>

<div class="practice">
	<div class="picture">
		{#if picture}<Groups {picture} />{/if}
		{#if caption}<p class="caption">{caption}</p>{/if}
		<p class="question">{questionOf(p)}</p>
		{#if reveal}<p class="verdict">{verdictOf(p)}</p>{/if}
	</div>

	{#if p.type === 'total'}
		<NumberEntry {note} text={entryText(p)} maxLength={2} bind:answer {locked} />
	{:else}
		<div class="choice">
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice {options} bind:answer {locked} />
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
	.choice :global(.choices) {
		flex-direction: column;
		gap: 0.6rem;
	}
	.choice :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.2rem, 5cqi, 1.6rem);
		min-height: 48px;
		min-width: 9em;
	}
</style>
