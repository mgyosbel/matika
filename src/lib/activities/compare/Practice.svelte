<script lang="ts">
	import type { Support } from '$lib/engine/types';
	import { answerOf, compareOptions, lineStart, SIGNS, type CompareProblem } from '$lib/math/compare';
	import MultipleChoice from '$lib/widgets/MultipleChoice.svelte';
	import NumberEntry from '$lib/widgets/NumberEntry.svelte';
	import NumberLine from '$lib/widgets/NumberLine.svelte';
	import NumberTiles from '$lib/widgets/NumberTiles.svelte';
	import PlaceBlocks from '$lib/widgets/PlaceBlocks.svelte';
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
	<span>
		{#if guided}<span class="tens">{tu(n)[0]}</span><span class="units">{tu(n)[1]}</span>{:else}{n}{/if}
	</span>
{/snippet}

<div class={['practice', { compact }]}>
	{#if p.type === 'compare'}
		<div class="picture">
			<div class={['pair', { blocks: p.show === 'blocks' }]}>
				{#each [p.a, p.b] as n, i (i)}
					{#if i === 1}
						{#if p.signs}<span class={['box', { picked: answer !== null }]}>{reveal ? SIGNS[c] : answer === null ? '?' : SIGNS[answer]}</span>{:else}<span
								class="vs"
							>
								y
							</span>{/if}
					{/if}
					<div class="side">
						{#if p.show === 'blocks'}
							<PlaceBlocks tens={tu(n)[0]} units={tu(n)[1]} labels={guided || reveal} compact />
						{/if}
						<span class="num">{@render num(n)}</span>
					</div>
				{/each}
			</div>
			<p class="ask">{p.signs ? '¿Qué signo va en medio?' : '¿Cuál es mayor?'}</p>
			{#if note}<p class="note">{note}</p>{/if}
		</div>
		<div class="choose">
			<MultipleChoice options={compareOptions(p, guided)} bind:answer {locked} />
		</div>
	{:else if p.type === 'order'}
		<OrderTaps {note} items={p.items} dir={p.dir} colored={guided} {reveal} {locked} bind:answer />
	{:else}
		<div class="picture">
			{#if p.type === 'line'}
				<NumberLine from={p.from} step={p.step} labels={guided ? 'ends-mid' : 'ends'} hole={p.at} {reveal} />
				<p class="ask">¿Qué número va en el <b class="q">?</b></p>
			{:else if p.type === 'neighbour'}
				{#if guided}
					<NumberLine
						from={lineStart(Math.min(p.n, c), Math.max(p.n, c))}
						step={1}
						labels="ends"
						hole={c - lineStart(Math.min(p.n, c), Math.max(p.n, c))}
						{reveal}
						marks={[p.n]}
					/>
				{:else}
					<div class="tiles"><NumberTiles items={p.dir === 'after' ? [p.n, hole] : [hole, p.n]} /></div>
				{/if}
				<p class="ask">¿Qué número va justo <b>{p.dir === 'after' ? 'después' : 'antes'}</b> del {p.n}?</p>
			{:else}
				{#if guided}
					<NumberLine from={lineStart(p.a, p.a + 2)} step={1} labels="ends" hole={c - lineStart(p.a, p.a + 2)} {reveal} marks={[p.a, p.a + 2]} />
				{:else}
					<div class="tiles"><NumberTiles items={[p.a, hole, p.a + 2]} /></div>
				{/if}
				<p class="ask">¿Qué número va <b>entre</b> el {p.a} y el {p.a + 2}?</p>
			{/if}
		</div>
		<NumberEntry {note} text="? =" maxLength={2} bind:answer {locked} />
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
	.practice.compact {
		column-gap: 1rem;
	}
	.picture {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.4rem, 2vh, 1rem);
		flex: 1 1 10rem;
		min-width: 0;
		max-width: 40rem;
	}
	.pair {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 3cqi, 1.5rem);
		width: 100%;
	}
	.pair.blocks {
		align-items: flex-end;
	}
	.side {
		flex: 0 1 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		min-width: 0;
	}
	.blocks .side {
		flex: 1 1 0;
		container-type: inline-size;
	}
	/* Blocks scale with the stage's width and the screen's height. */
	/* Blocks size to their half of the pair and to the screen's height, in one row. */
	.side :global(.place-blocks.compact) {
		--u: min(0.75px, 0.3cqi);
	}
	@media (max-height: 500px) {
		.side :global(.place-blocks.compact) {
			--u: min(0.75px, 0.3cqi, 0.08vh);
		}
	}
	.side :global(.pieces) {
		flex-wrap: nowrap;
	}
	.side :global(.place-blocks) {
		gap: 0.3rem;
	}
	.side :global(.count) {
		font-size: clamp(0.9rem, 2.6cqi, 1.15rem);
	}
	.num {
		font-family: var(--digits);
		font-size: clamp(2.4rem, min(12cqi, 16vh), 5rem);
		font-weight: 700;
		line-height: 1;
	}
	.blocks .num {
		font-size: clamp(2rem, min(7cqi, 9vh), 3rem);
	}
	.ask {
		margin: 0;
		font-size: min(1.4rem, 5.5vh, 6cqi);
		text-align: center;
	}
	.box {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.2em;
		height: 1.2em;
		font-family: var(--digits);
		font-size: clamp(2rem, min(8cqi, 10vh), 3.4rem);
		font-weight: 700;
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
		font-size: 1.6rem;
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
	/* Tiles size themselves to the picture, not the whole stage, so they stay in one row beside the Keypad. */
	.tiles {
		container-type: inline-size;
		width: 100%;
	}
	.compact .choose :global(.choices) {
		flex-direction: row;
	}
	.choose :global(.choices) {
		flex-direction: column;
		gap: 0.5rem;
	}
	.practice :global(.choice) {
		min-width: 3.5em;
		min-height: 44px;
		padding-block: 0.1rem;
		font-size: clamp(1.3rem, min(5cqi, 7vh), 2rem);
	}
</style>
