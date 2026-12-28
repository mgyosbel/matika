<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, EVEN, ODD, sequence, type CountProblem } from '$lib/math/counting';
	import Counters from '$lib/widgets/Counters.svelte';
	import HundredChart from '$lib/widgets/HundredChart.svelte';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import NumberTiles from '$lib/widgets/NumberTiles.svelte';
	import Pairs from '$lib/widgets/Pairs.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		work = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: CountProblem;
		support: Support;
		answer?: number | null;
		work?: null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();
	void work;

	const c = $derived(answerOf(p));
	const hole = $derived(reveal ? c : null);
	const row = (n: number) => Math.floor((n - 1) / 10);
	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
</script>

<div class={["practice", { compact }]}>
	<div class="picture">
		{#if p.type === 'objects'}
			<Counters count={p.count} thing={p.thing} counter={support === 'guided'} {locked} {compact} />
		{:else if p.type === 'chart'}
			{#if support === 'guided'}
				<HundredChart hidden={reveal ? undefined : p.target} size={40} />
			{:else if support === 'independent'}
				<HundredChart hidden={reveal ? undefined : p.target} rows={[row(p.target), row(p.target)]} size={44} />
			{:else}
				<NumberTiles items={[p.target - 1, hole, p.target + 1]} />
			{/if}
		{:else if p.type === 'neighbour'}
			{#if support === 'guided'}
				<HundredChart
					hidden={reveal ? undefined : c}
					rows={[row(Math.min(p.n, c)), row(Math.max(p.n, c))]}
					size={44}
				/>
			{:else}
				<NumberTiles items={p.dir === 'after' ? [p.n, hole] : [hole, p.n]} />
			{/if}
			<p class="ask">¿Qué número va justo <b>{p.dir === 'after' ? 'después' : 'antes'}</b> del {p.n}?</p>
		{:else if p.type === 'skip'}
			<NumberTiles items={sequence(p).map((n) => n ?? hole)} hop={support === 'guided' ? p.step : undefined} />
		{:else}
			<p class="big">{p.n}</p>
			{#if support === 'guided'}
				<Pairs n={p.n} />
			{:else if support === 'independent' && p.n <= 20}
				<Pairs n={p.n} paired={reveal} />
			{/if}
		{/if}
	</div>

	{#if p.type === 'parity'}
		<div class="choose">
			<p class="ask">¿El {p.n} es par o impar?</p>
			<MultipleChoice
				options={[
					{ label: 'Par', value: EVEN },
					{ label: 'Impar', value: ODD }
				]}
				bind:answer
				{locked}
			/>
		</div>
	{:else}
		<NumberEntry {note} text="" maxLength={3} bind:answer {locked} />
	{/if}
</div>

<style>
	.practice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1.5rem 2rem;
	}
	.practice.compact {
		column-gap: 1rem;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.ask {
		margin: 0;
		font-size: 1.4rem;
		text-align: center;
	}
	.big {
		margin: 0;
		font-family: var(--digits);
		font-size: 5rem;
		font-weight: 700;
		line-height: 1;
	}
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
	}
	.choose :global(.choice) {
		font-size: 2.4rem;
		min-width: 5em;
		padding: 0.6rem 1rem;
	}
</style>
