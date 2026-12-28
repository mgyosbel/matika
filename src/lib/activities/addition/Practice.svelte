<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { addends, answerOf, storyText, type AddProblem } from '$lib/math/addition';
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
	<div class="picture">
		{#if p.type === 'story'}
			<p class="story">{storyText(p)}</p>
		{/if}
		{#if p.type === 'turn'}
			<p class="sum known">{p.b} + {p.a} = {c}</p>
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
			<p class="sum">{p.part} + <span class="q">{hole}</span> = {p.whole}</p>
		{:else if p.type !== 'story' && (p.type !== 'join' || support !== 'guided')}
			<p class="sum">{p.a} + {p.b} = <span class="q">{hole}</span></p>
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
		max-width: 100%;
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
	.sum {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(2.2rem, 8vw, 3.2rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.known {
		color: var(--pencil);
		font-size: clamp(1.6rem, 6vw, 2.2rem);
	}
	.q {
		color: var(--warn);
	}
	.story {
		margin: 0;
		font-size: clamp(1.2rem, 4vw, 1.5rem);
		line-height: 1.4;
		max-width: 32rem;
		text-align: center;
	}
</style>
