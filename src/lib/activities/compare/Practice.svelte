<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, compareOptions, lineStart, SIGNS, type CompareProblem } from '$lib/math/compare';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import NumberLine from '$lib/widgets/NumberLine.svelte';
	import NumberTiles from '$lib/widgets/NumberTiles.svelte';
	import PlaceBlocks from '$lib/activities/place-value/PlaceBlocks.svelte';
	import OrderTaps from './OrderTaps.svelte';

	let {
		problem: p,
		support,
		answer = $bindable(null),
		reveal = false,
		locked = false,
		compact = false
	}: {
		problem: CompareProblem;
		support: Support;
		answer?: number | null;
		reveal?: boolean;
		locked?: boolean;
		/** Smaller pictures, for the narrower Check-in page. */
		compact?: boolean;
	} = $props();

	const note = $derived(support === 'paper' ? '✏️ En tu cuaderno' : undefined);
	const guided = $derived(support === 'guided');
	const c = $derived(answerOf(p));
	const hole = $derived(reveal ? c : null);
	const tu = (n: number) => [Math.floor(n / 10), n % 10] as const;
</script>

{#snippet num(n: number)}
	<span>{#if guided}<span class="tens">{tu(n)[0]}</span><span class="units">{tu(n)[1]}</span>{:else}{n}{/if}</span>
{/snippet}

<div class={['practice', { compact }]}>
	{#if p.type === 'compare'}
		<div class="picture">
			{#if p.show === 'blocks'}
				<div class="pair">
					{#each [p.a, p.b] as n, i (i)}
						<div class="side">
							<PlaceBlocks tens={tu(n)[0]} units={tu(n)[1]} labels={guided || reveal} compact />
						</div>
					{/each}
				</div>
			{/if}
			<p class="big">
				{@render num(p.a)}
				{#if p.signs}<span class={['box', { picked: answer !== null }]}>{reveal ? SIGNS[c] : answer === null ? '?' : SIGNS[answer]}</span>{:else}<span class="vs">y</span>{/if}
				{@render num(p.b)}
			</p>
			<p class="ask">{p.signs ? '¿Qué signo va en medio?' : '¿Cuál es mayor?'}</p>
		</div>
		<div class="choose">
			{#if note}<p class="note">{note}</p>{/if}
			<MultipleChoice options={compareOptions(p, guided)} bind:answer {locked} />
		</div>
	{:else if p.type === 'order'}
		{#if note}<p class="note">{note}</p>{/if}
		<OrderTaps items={p.items} dir={p.dir} colored={guided} {reveal} {locked} bind:answer />
	{:else}
		<div class="picture">
			{#if p.type === 'line'}
				<NumberLine from={p.from} step={p.step} labels={guided ? 'ends-mid' : 'ends'} hole={p.at} {reveal} />
				<p class="ask">¿Qué número va en el <b class="q">?</b></p>
			{:else if p.type === 'neighbour'}
				{#if guided}
					<NumberLine from={lineStart(Math.min(p.n, c), Math.max(p.n, c))} step={1} labels="ends" hole={c - lineStart(Math.min(p.n, c), Math.max(p.n, c))} {reveal} marks={[p.n]} />
				{:else}
					<NumberTiles items={p.dir === 'after' ? [p.n, hole] : [hole, p.n]} />
				{/if}
				<p class="ask">¿Qué número va justo <b>{p.dir === 'after' ? 'después' : 'antes'}</b> del {p.n}?</p>
			{:else}
				{#if guided}
					<NumberLine from={lineStart(p.a, p.a + 2)} step={1} labels="ends" hole={c - lineStart(p.a, p.a + 2)} {reveal} marks={[p.a, p.a + 2]} />
				{:else}
					<NumberTiles items={[p.a, hole, p.a + 2]} />
				{/if}
				<p class="ask">¿Qué número va <b>entre</b> el {p.a} y el {p.a + 2}?</p>
			{/if}
		</div>
		<NumberEntry {note} text="" maxLength={2} bind:answer {locked} />
	{/if}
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
	.practice.compact {
		column-gap: 1rem;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		min-width: 0;
		width: min(100%, 40rem);
	}
	.pair {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 1rem;
		width: 100%;
	}
	.side {
		flex: 1 1 0;
		display: flex;
		justify-content: center;
		min-width: 0;
	}
	.ask {
		margin: 0;
		font-size: 1.4rem;
		text-align: center;
	}
	.big {
		margin: 0;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-family: var(--digits);
		font-size: clamp(3rem, 14cqi, 5rem);
		font-weight: 700;
		line-height: 1;
	}
	.box {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.2em;
		height: 1.2em;
		border: 3px dashed var(--warn);
		border-radius: 0.3em;
		color: var(--warn);
	}
	.box.picked {
		border-style: solid;
		border-color: var(--ink);
		color: var(--ink);
	}
	.vs {
		font-family: var(--hand);
		font-size: 0.5em;
		color: var(--pencil);
	}
	.choose {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}
	.note {
		margin: 0;
		font-size: 1.2rem;
	}
	.q {
		color: var(--warn);
	}
	.tens {
		color: var(--tens);
	}
	.units {
		color: var(--units);
	}
	.practice :global(.choice) {
		min-height: 44px;
	}
</style>
