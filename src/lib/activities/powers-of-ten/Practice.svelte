<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, SHIFT_OPTIONS, type PowersProblem } from '$lib/math/powers-of-ten';
	import { formatNumber } from '$lib/math/format';
	import { PLACE_NAMES } from '$lib/math/place-value';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import Equation from '$lib/widgets/Equation.svelte';
	import { questionOf } from './activity';
	import PlaceChart from './PlaceChart.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: PowersProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const hole = $derived(reveal ? formatNumber(answerOf(p)) : '?');
	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
</script>

<div class={['practice', { shift: p.type === 'shift' }]}>
	<div class="picture">
		{#if p.type === 'shift'}
			{#if guided}
				<PlaceChart n={p.op === 'times' ? 34 : 34 * 10 ** p.k} k={p.k} op={p.op} hidden={!reveal} />
			{/if}
			<p class="story">{questionOf(p)}</p>
		{:else if p.type === 'story'}
			<p class="story">{questionOf(p)}</p>
		{:else}
			{#if guided && p.type === 'multiple'}
				<p class="split">{p.b} × {p.a} {PLACE_NAMES[p.k]}</p>
			{:else if guided && p.type !== 'multiple'}
				<PlaceChart n={p.n} k={p.k} op={p.type} hidden={!reveal} />
			{/if}
			<Equation>{questionOf(p)} <span class="q">{hole}</span></Equation>
		{/if}
	</div>
	{#if p.type === 'shift'}
		<MultipleChoice options={SHIFT_OPTIONS} bind:answer {locked} tick />
	{:else}
		<NumberEntry {note} text="" maxLength={6} bind:answer {locked} />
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
		gap: 0.75rem;
		flex: 1 1 18rem;
		min-width: 0;
		max-width: 44rem;
	}
	.story {
		margin: 0;
		font-size: clamp(1.2rem, 5cqi, 1.5rem);
		line-height: 1.4;
		max-width: 32rem;
		text-align: center;
	}
	.split {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.3rem, 5cqi, 1.8rem);
		font-weight: 700;
		text-align: center;
	}
	.picture :global(.sum) {
		font-size: clamp(1.6rem, 8cqi, 3rem);
		white-space: normal;
		text-align: center;
	}
	.shift :global(.choices) {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-auto-flow: column;
		grid-template-rows: repeat(3, auto);
		gap: 0.6rem;
		flex: 0 1 26rem;
		width: min(100%, 26rem);
	}
	.shift :global(.choice) {
		font-family: inherit;
		font-size: clamp(1rem, 3.5cqi, 1.2rem);
		min-width: 0;
		min-height: 48px;
		padding: 0.3rem 0.5rem;
		line-height: 1.2;
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.5rem 1rem;
		}
		.picture {
			gap: 0.4rem;
		}
		.picture :global(.sum) {
			font-size: 1.6rem;
		}
		.shift .picture {
			flex-basis: 12rem;
		}
		.shift :global(.choices) {
			gap: 0.4rem;
			flex: 0 0 19rem;
			width: 19rem;
		}
		.shift :global(.choice) {
			font-size: 1rem;
			min-height: 44px;
			padding-block: 0.2rem;
		}
	}
</style>
