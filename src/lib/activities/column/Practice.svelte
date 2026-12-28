<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { opSign } from '$lib/math/format';
	import { answerOf, carries, storyText, tensOf, unitsOf, type ColumnProblem } from '$lib/math/column';
	import ColumnSum from '$lib/widgets/ColumnSum.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import Equation from '$lib/widgets/Equation.svelte';
	import JoinBlocks from './JoinBlocks.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: ColumnProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const s = $derived(opSign(p.op));
	const hole = $derived(reveal ? String(answerOf(p)) : '?');
	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
</script>

{#if p.type === 'column' && (support !== 'paper' || reveal)}
	<ColumnSum op={p.op} a={p.a} b={p.b} carry={!!p.carryRow} bind:answer {reveal} {locked} />
{:else}
	<div class="practice">
		<div class="picture">
			{#if p.type === 'story'}
				<p class="story">{storyText(p)}</p>
			{:else}
				{#if p.type === 'blocks' && support !== 'paper'}
					<JoinBlocks op={p.op} a={p.a} b={p.b} labels={guided} />
				{:else if p.type === 'tens' && guided}
					<JoinBlocks op={p.op} a={p.a} b={p.b} />
				{:else if p.type === 'split' && guided}
					<p class="split">
						<span class="tens">{tensOf(p.a) * 10} {s} {tensOf(p.b) * 10}</span>
						<small>decenas</small>
						y
						<span class="units">{unitsOf(p.a)} {s} {unitsOf(p.b)}</span>
						<small>unidades</small>
					</p>
				{/if}
				<Equation>{p.a} {s} {p.b} = <span class="q">{hole}</span></Equation>
			{/if}
		</div>
		<NumberEntry {note} text="" maxLength={carries(p.op, p.a, p.b) ? 3 : 2} bind:answer {locked} />
	</div>
{/if}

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
		gap: 1rem;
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
		font-size: clamp(1.4rem, 6cqi, 2rem);
		font-weight: 700;
		text-align: center;
	}
	.split small {
		font-family: inherit;
		font-size: 0.6em;
		font-weight: 400;
	}
	.picture :global(.sum) {
		font-size: clamp(1.6rem, 8cqi, 3rem);
	}
	@media (max-height: 500px) {
		.practice {
			gap: 0.5rem 1rem;
		}
		.picture {
			gap: 0.4rem;
		}
		.picture :global(.sum) {
			font-size: 1.8rem;
		}
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
</style>
