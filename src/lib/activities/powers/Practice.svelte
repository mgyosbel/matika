<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { formatNumber } from '$lib/math/format';
	import { answerOf, READINGS, type PowerProblem } from '$lib/math/powers';
	import Equation from '$lib/widgets/Equation.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import { factorsText } from './activity';
	import Power from './Power.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: PowerProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const hole = $derived(reveal ? formatNumber(answerOf(p)) : '?');
</script>

<div class={['practice', p.type]}>
	<div class="picture">
		{#if p.type === 'value'}
			{#if support === 'guided'}<p class="hint-line">{factorsText(p.b, p.e)}</p>{/if}
			<Equation><Power b={p.b} e={p.e} /> = <span class="q">{hole}</span></Equation>
		{:else if p.type === 'exponent'}
			<p class="product">
				{#each Array.from({ length: p.n - 1 }, (_, i) => i) as i (i)}<span>{p.b} ×</span>{' '}{/each}<span>
					{p.b} = <Power b={p.b} e={reveal ? p.n : null} />
				</span>
			</p>
		{:else}
			<p class="ask">¿Cómo se lee?</p>
			<Equation><Power b={p.b} e={p.e} /></Equation>
		{/if}
	</div>
	{#if p.type === 'read'}
		<MultipleChoice options={READINGS} bind:answer {locked} tick />
	{:else}
		<NumberEntry {note} text="" maxLength={p.type === 'value' ? 5 : 2} bind:answer {locked} />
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
		gap: 0.5rem;
		flex: 1 1 12rem;
		min-width: 0;
	}
	.product {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 0.3em;
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.5rem, min(7cqi, 12cqb), 2.6rem);
		font-weight: 700;
	}
	.product span {
		white-space: nowrap;
	}
	.product :global(.q) {
		color: var(--warn);
	}
	.hint-line,
	.ask {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.2rem, 5cqi, 1.8rem);
		font-weight: 700;
		color: var(--pencil);
	}
	.ask {
		color: inherit;
	}
	.read :global(.choice) {
		font-family: inherit;
		font-size: clamp(1.1rem, 4.5cqi, 1.5rem);
		min-height: 56px;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.5rem 1rem;
		}
		.picture {
			flex-basis: 9rem;
		}
		.read :global(.choice) {
			min-height: 48px;
			font-size: 1.2rem;
		}
	}
</style>
