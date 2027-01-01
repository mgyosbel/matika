<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, estimateOf, isX8, roundTens, storyText, type LongMulProblem } from '$lib/math/long-multiplication';
	import { formatNumber } from '$lib/math/format';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import Equation from '$lib/widgets/Equation.svelte';
	import { questionOf } from './activity';
	import AreaParts from './AreaParts.svelte';
	import ColumnLong from './ColumnLong.svelte';
	import ColumnProduct from './ColumnProduct.svelte';
	import MulBlocks from './MulBlocks.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: {
		problem: LongMulProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
	} = $props();

	const hole = $derived(reveal ? formatNumber(answerOf(p)) : '?');
	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
</script>

{#if p.type === 'column' && (support !== 'paper' || reveal)}
	<ColumnProduct a={p.a} b={p.b} bind:answer {reveal} {locked} />
{:else if p.type === 'long' && (support !== 'paper' || reveal)}
	<ColumnLong a={p.a} b={p.b} bind:answer {reveal} {locked} />
{:else}
	<div class="practice">
		<div class="picture">
			{#if p.type === 'story' || p.type === 'long-story'}
				<p class="story">{storyText(p)}</p>
			{:else}
				{#if (p.type === 'tens' || p.type === 'split') && guided}
					<MulBlocks a={p.a} b={p.b} />
				{/if}
				{#if p.type === 'split' && guided}
					<p class="split">
						{p.b} × <span class="tens">{p.a - (p.a % 10)}</span> + {p.b} × <span class="units">{p.a % 10}</span>
					</p>
				{:else if p.type === 'estimate' && guided}
					<p class="split">{formatNumber(p.a)} → {estimateOf(p.a)}</p>
				{:else if p.type === 'partials' && guided}
					<AreaParts a={p.a} b={p.b} />
					<p class="split">
						<span class="units">{p.b % 10}</span> × {p.a} + <span class="tens">{p.b - (p.b % 10)}</span> × {p.a}
					</p>
				{:else if p.type === 'long-estimate' && guided}
					<p class="split">{p.b} → {roundTens(p.b)} &nbsp; {formatNumber(p.a)} → {estimateOf(p.a)}</p>
				{/if}
				<Equation>{questionOf(p)} <span class="q">{hole}</span></Equation>
			{/if}
		</div>
		<NumberEntry {note} text="" maxLength={isX8(p) ? 5 : 4} bind:answer {locked} />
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
		font-size: clamp(1.4rem, 6cqi, 2rem);
		font-weight: 700;
		text-align: center;
	}
	.picture :global(.sum) {
		font-size: clamp(1.6rem, 8cqi, 3rem);
		white-space: normal;
		text-align: center;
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
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
</style>
