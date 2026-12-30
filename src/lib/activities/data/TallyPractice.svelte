<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, SURVEYS, type DataProblem } from '$lib/math/data';
	import Icon from '$lib/widgets/Icon.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { question } from './activity';
	import Tally from './Tally.svelte';
	import TallyTable from './TallyTable.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: DataProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
	const c = $derived(answerOf(p));
</script>

<div class={['practice', { compact }]}>
	<div class="picture">
		{#if p.type === 'sort-count'}
			<div class="pile" role="img" aria-label={SURVEYS[p.survey].title}>
				{#each p.items as item, i (i)}
					<span class="item"><Icon id={SURVEYS[p.survey].categories[item].icon} size="100%" seed={i + 1} /></span>
				{/each}
			</div>
		{:else if p.type === 'tally-read'}
			<div class="card"><Tally count={p.count} labels={guided} size={compact ? 3 : 4} /></div>
		{:else}
			<TallyTable
				table={p.table}
				labels={guided && p.type === 'how-many'}
				numbers={(guided && p.type !== 'how-many') || (reveal && p.type !== 'how-many')}
				{compact}
			/>
		{/if}
		<p class="ask">{question(p)}</p>
	</div>
	{#if p.type === 'most' || p.type === 'least'}
		{@const t = SURVEYS[p.table.survey]}
		<div class="options" role="radiogroup" aria-label={question(p)}>
			{#each p.table.rows as row, i (row.category)}
				<button
					class={['btn pick', { picked: answer === i, right: reveal && c === i }]}
					role="radio"
					aria-checked={answer === i}
					disabled={locked}
					onclick={() => (answer = i)}
				>
					<Icon id={t.categories[row.category].icon} size="2.5rem" />
					{t.categories[row.category].many}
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
		gap: 1.5rem 2rem;
		max-width: 100%;
	}
	.practice.compact {
		gap: 1rem;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		max-width: 100%;
	}
	.ask {
		margin: 0;
		font-size: 1.4rem;
		text-align: center;
	}
	.pile {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem;
		max-width: min(100cqi, 26rem);
		padding: 0.75rem;
		background: #fff;
		border: 2px solid var(--ink, #222);
		border-radius: 1rem;
	}
	.item {
		width: clamp(2.5rem, 10cqi, 3.5rem);
		height: clamp(2.5rem, 10cqi, 3.5rem);
	}
	.compact .item {
		width: clamp(2.2rem, 9cqi, 2.8rem);
		height: clamp(2.2rem, 9cqi, 2.8rem);
	}
	.card {
		background: #fff;
		padding: 0.75rem 1rem;
		border-radius: 1rem;
		border: 2px solid var(--ink, #222);
		max-width: 100%;
		box-sizing: border-box;
	}
	.options {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
	}
	.pick {
		min-height: 44px;
		min-width: 44px;
		font-size: 1.3rem;
		padding: 0.5rem 1rem;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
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
