<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, storyText, type SubProblem } from '$lib/math/subtraction10';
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
	/** Subtractions from past 10 (S3) need a second ten-frame and the track to 20. */
	const to20 = $derived(p.a > 10);
</script>

<div class="practice">
	<div class="picture">
		{#if p.type === 'story' || p.type === 'compare'}
			<p class="story">{storyText(p)}</p>
		{/if}
		{#if p.type === 'family'}
			<Equation known>{c} + {p.b} = {p.a}</Equation>
		{/if}

		{#if p.type === 'take'}
			{#if support !== 'paper'}<TenFrame a={p.a} b={0} crossed={p.b} thing={p.thing} counter={guided} {locked} />{/if}
		{:else if p.type === 'back'}
			{#if support !== 'paper'}
				<NumberTrack from={p.a} to={to20 ? 20 : 10} back hops={guided || reveal ? p.b : 0} hidden={guided && !reveal ? c : undefined} />
			{/if}
		{:else if to20 && p.type === 'family'}
			{#if guided}<TenFrames a={c} b={p.b} />{/if}
		{:else if to20 && p.type === 'story'}
			{#if guided}<TenFrames a={p.a} b={0} crossed={p.b} />{/if}
		{:else if to20 && (p.type === 'cross' || p.type === 'diff')}
			{#if guided}<TenFrames a={p.a} b={0} crossed={p.b} counter {locked} />{/if}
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
		width: min(100%, 14rem);
	}
	.story {
		margin: 0;
		font-size: clamp(1.2rem, 5cqi, 1.5rem);
		line-height: 1.4;
		max-width: 32rem;
		text-align: center;
	}
	/* Leaves room for the prompt and Comprobar on a 700 px tall tablet. */
	.picture :global(.ten-frame) {
		width: min(100%, 26rem, 50vh);
	}
	.picture :global(.ten-frames) {
		width: min(100%, 36rem, 80vh);
	}
	/* Short landscape phones: the stage has the full height, so the objects stay 44 px to tap. */
	@media (max-height: 500px) {
		.picture :global(.ten-frame) {
			width: min(100%, 26rem, 60vh);
		}
	}
	.pair :global(.ten-frame) {
		width: 100%;
	}
	.pair {
		width: min(100%, 14rem, 34vh);
	}
</style>
