<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { neighbours, roundOptions, roundTo, type RoundProblem } from '$lib/math/rounding';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import NumberLine from '$lib/widgets/NumberLine.svelte';
	import { estimateAsk, opSign, placeName } from './activity';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false
	}: { problem: RoundProblem; support: Support; answer?: number | null; reveal?: boolean; locked?: boolean } = $props();

	const note = $derived(support === 'paper' ? 'En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
</script>

<div class="practice">
	{#if p.type === 'round'}
		{#if guided}
			<div class="picture">
				<NumberLine from={neighbours(p.n, p.to)[0]} step={p.to / 10} labels="ends-mid" marks={[p.n]} />
				<p class="ask">Redondea el {p.n} a la <b>{placeName(p.to)}</b>.{#if reveal}&nbsp; {p.n} → {roundTo(p.n, p.to)}{/if}</p>
			</div>
			<MultipleChoice options={roundOptions(p)} bind:answer {locked} />
		{:else}
			<NumberEntry note={`${note ? `${note}: r` : 'R'}edondea a la ${placeName(p.to)}`} text="{p.n} →" maxLength={3} bind:answer {locked} />
		{/if}
	{:else}
		<div class="picture">
			{#if guided}
				<p class="rounded">{p.a} → {roundTo(p.a, p.to)} &nbsp; {p.b} → {roundTo(p.b, p.to)}</p>
			{:else}
				<p class="big">{p.a} {opSign(p.op)} {p.b}</p>
				{#if support === 'independent'}<p class="ask">{estimateAsk(p.to)}</p>{/if}
			{/if}
		</div>
		<NumberEntry
			{note}
			text={guided ? `${roundTo(p.a, p.to)} ${opSign(p.op)} ${roundTo(p.b, p.to)} =` : '≈'}
			maxLength={3}
			bind:answer
			{locked}
		/>
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 3vh, 1.5rem) clamp(0.75rem, 2.5cqi, 2rem);
		width: 100%;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 2vh, 1rem);
		flex: 1 1 14rem;
		min-width: 0;
		max-width: 40rem;
	}
	.big {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.8rem, min(8cqi, 9vh), 3.2rem);
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}
	.rounded {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.3rem, min(5cqi, 7vh), 2rem);
		color: var(--pencil);
		white-space: nowrap;
	}
	.picture :global(.number-line) {
		width: min(100%, 40rem, 130vh);
	}
	.ask {
		margin: 0;
		font-size: min(1.4rem, 5.5vh, 6cqi);
		text-align: center;
	}
	.practice :global(.choice) {
		min-height: 44px;
		font-size: clamp(1.3rem, min(5cqi, 7vh), 2rem);
	}
</style>
