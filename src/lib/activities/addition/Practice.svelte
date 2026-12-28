<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { addends, answerOf, storyText, type AddProblem } from '$lib/math/addition';
	import Equation from './Equation.svelte';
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
		problem: AddProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const c = $derived(answerOf(p));
	const hole = $derived(reveal ? String(c) : '?');
	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const [big, small] = $derived(addends(p));
</script>

<div class="practice">
	{#if p.type === 'story'}
		<p class="story">{storyText(p)}</p>
	{/if}
	<div class="picture">
		{#if p.type === 'turn'}
			<Equation known>{p.b} + {p.a} = {c}</Equation>
		{/if}

		{#if p.type === 'count-on'}
			{#if support !== 'paper'}
				<NumberTrack from={big} hops={support === 'guided' || reveal ? small : 0} hidden={reveal || support !== 'guided' ? undefined : c} />
			{/if}
		{:else if p.type === 'bond'}
			{#if support !== 'paper'}<TenFrame a={p.part} b={reveal ? c : 0} />{/if}
		{:else if p.type === 'join'}
			{#if support !== 'paper'}<TenFrame a={p.a} b={p.b} thing={p.thing} counter={support === 'guided'} {locked} />{/if}
		{:else if support === 'guided'}
			<TenFrame a={p.a} b={p.b} counter {locked} />
		{/if}

		{#if p.type === 'bond'}
			<Equation>{p.part} + <span class="q">{hole}</span> = {p.whole}</Equation>
		{:else if p.type !== 'story' && (p.type !== 'join' || support !== 'guided')}
			<Equation>{p.a} + {p.b} = <span class="q">{hole}</span></Equation>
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
			width: min(100%, 26rem, 42cqh);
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
		.story ~ .picture :global(.ten-frame) {
			width: min(100%, 26rem, 115cqh);
		}
	}
</style>
