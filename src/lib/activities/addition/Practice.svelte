<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { addends, answerOf, makeTen, storyText, type AddProblem } from '$lib/math/addition';
	import Equation from '$lib/widgets/Equation.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import NumberTrack from '$lib/widgets/NumberTrack.svelte';
	import TenFrame from '$lib/widgets/TenFrame.svelte';
	import TenFrames from '$lib/widgets/TenFrames.svelte';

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
	/** Sums past 10 (S3) need a second ten-frame and the track to 20. */
	const to20 = $derived(c > 10);
</script>

<div class="practice">
	<div class="picture">
		{#if p.type === 'story'}
			<p class="story">{storyText(p)}</p>
		{/if}
		{#if p.type === 'turn'}
			<Equation known>{p.b} + {p.a} = {c}</Equation>
		{/if}

		{#if p.type === 'count-on'}
			{#if support !== 'paper'}
				<NumberTrack
					from={big}
					to={to20 ? 20 : 10}
					hops={support === 'guided' || reveal ? small : 0}
					hidden={reveal || support !== 'guided' ? undefined : c}
				/>
			{/if}
		{:else if p.type === 'bond'}
			{#if support !== 'paper'}<TenFrame a={p.part} b={reveal ? c : 0} />{/if}
		{:else if p.type === 'join'}
			{#if support !== 'paper'}
				{#if to20}
					<TenFrames a={p.a} b={p.b} thing={p.thing} counter={support === 'guided'} {locked} />
				{:else}
					<TenFrame a={p.a} b={p.b} thing={p.thing} counter={support === 'guided'} {locked} />
				{/if}
			{/if}
		{:else if p.type === 'make-ten'}
			{#if support === 'guided'}<TenFrames a={makeTen(p).big} b={makeTen(p).small} />{/if}
		{:else if support === 'guided'}
			{#if to20}<TenFrames a={p.a} b={p.b} counter {locked} />{:else}<TenFrame a={p.a} b={p.b} counter {locked} />{/if}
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
	.picture :global(.ten-frames) {
		width: min(100%, 36rem, 80vh);
	}
	.story {
		margin: 0;
		font-size: clamp(1.2rem, 5cqi, 1.5rem);
		line-height: 1.4;
		max-width: 32rem;
		text-align: center;
	}
	/* Phones: tighter, so the story, the frames and the sum fit the height. */
	@media (max-height: 500px), (orientation: portrait) and (max-width: 600px) {
		.picture {
			gap: 0.4rem;
		}
		.story {
			font-size: 1.1rem;
			line-height: 1.3;
		}
	}
</style>
