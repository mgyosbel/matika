<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, storyText, type SubProblem } from '$lib/math/subtraction10';
	import Equation from '../addition/Equation.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import NumberTrack from '$lib/widgets/NumberTrack.svelte';
	import TenFrame from '$lib/widgets/TenFrame.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: SubProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const c = $derived(answerOf(p));
	const hole = $derived(reveal ? String(c) : '?');
	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
</script>

<div class="practice">
	{#if p.type === 'story' || p.type === 'compare'}
		<p class="story">{storyText(p)}</p>
	{/if}
	<div class="picture">
		{#if p.type === 'family'}
			<Equation known>{c} + {p.b} = {p.a}</Equation>
		{/if}

		{#if p.type === 'take'}
			{#if support !== 'paper'}<TenFrame a={p.a} b={0} crossed={p.b} thing={p.thing} counter={guided} {locked} />{/if}
		{:else if p.type === 'back'}
			{#if support !== 'paper'}
				<NumberTrack from={p.a} back hops={guided || reveal ? p.b : 0} hidden={guided && !reveal ? c : undefined} />
			{/if}
		{:else if p.type === 'missing'}
			{#if guided || reveal}<NumberTrack from={p.b} hops={reveal ? c : 0} />{/if}
		{:else if p.type === 'compare'}
			{#if guided}
				<div class="pair">
					<TenFrame a={p.a} b={0} />
					<TenFrame a={0} b={p.b} />
				</div>
			{/if}
		{:else if p.type === 'family'}
			{#if guided}<TenFrame a={c} b={p.b} />{/if}
		{:else if p.type === 'story'}
			{#if guided}<TenFrame a={p.a} b={0} crossed={p.b} />{/if}
		{:else if guided}
			<TenFrame a={p.a} b={0} crossed={p.b} counter {locked} />
		{/if}

		{#if p.type === 'missing'}
			<Equation>{p.b} + <span class="q">{hole}</span> = {p.a}</Equation>
			<Equation known>{p.a} − {p.b} = <span class="q">{hole}</span></Equation>
		{:else if p.type !== 'story' && p.type !== 'compare' && (p.type !== 'take' || !guided)}
			<Equation>{p.a} − {p.b} = <span class="q">{hole}</span></Equation>
		{/if}
	</div>

	<NumberEntry {note} text="" maxLength={2} bind:answer {locked} />
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1.5rem 2rem;
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		flex: 1 1 18rem;
		min-width: 0;
		max-width: 44rem;
	}
	.pair {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: min(100%, 20rem, 36cqh);
	}
	.story {
		flex-basis: 100%;
		margin: 0 auto;
		font-size: clamp(1rem, min(5cqi, 6cqh), 1.5rem);
		line-height: 1.4;
		max-width: 40rem;
		text-align: center;
	}
	/* A narrow stage (a phone upright): the picture leaves room for the Keypad below it. */
	@container (max-width: 500px) {
		.practice {
			gap: 0.75rem;
		}
		.picture {
			gap: 0.5rem;
		}
		.picture :global(.ten-frame) {
			width: min(100%, 26rem, 45cqh);
		}
	}
	/* A short stage (a phone on its side): the picture sits beside the answer. */
	@container (max-height: 320px) {
		.practice {
			gap: 0.4rem 1rem;
		}
		.picture {
			flex: 1 1 0;
			flex-flow: row wrap;
			justify-content: center;
			gap: 0.4rem 1rem;
		}
		.pair {
			flex-direction: row;
			width: auto;
		}
		.pair :global(.ten-frame) {
			width: min(100%, 13rem, 70cqh);
		}
		.story ~ .picture :global(.ten-frame) {
			width: min(100%, 26rem, 115cqh);
		}
	}
</style>
