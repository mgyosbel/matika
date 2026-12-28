<script lang="ts">
	import { signOf, SIGNS, sorted } from '$lib/math/compare';
	import NumberLine from '$lib/widgets/NumberLine.svelte';
	import PlaceBlocks from '$lib/activities/place-value/PlaceBlocks.svelte';
	import { signSentence, type CompareDemo } from './activity';

	let { widget }: { widget: CompareDemo; ondone: () => void } = $props();

	const tu = (n: number) => [Math.floor(n / 10), n % 10] as const;
</script>

<div class="demo">
	{#if widget.type === 'pair'}
		<div class="pair">
			{#each [widget.a, widget.b] as n, i (i)}
				{#if i === 1}<span class="mid">{widget.signs ? SIGNS[signOf(widget.a, widget.b)] : 'y'}</span>{/if}
				<div class="side">
					<PlaceBlocks tens={tu(n)[0]} units={tu(n)[1]} compact />
					<span class="num">{n}</span>
				</div>
			{/each}
		</div>
		{#if widget.signs}
			<p class="say">{signSentence(widget.a, widget.b, signOf(widget.a, widget.b))}</p>
		{:else}
			<p class="say">El mayor es el <b>{Math.max(widget.a, widget.b)}</b>.</p>
		{/if}
	{:else if widget.type === 'line'}
		<NumberLine from={widget.from} step={widget.step} marks={widget.marks} />
	{:else}
		<p class="big">
			{sorted(widget.items, widget.dir)
				.map((i) => widget.items[i])
				.join(widget.dir === 'up' ? ' < ' : ' > ')}
		</p>
		<p class="say">{widget.dir === 'up' ? 'De menor a mayor' : 'De mayor a menor'}</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.3rem, 1.5vh, 0.75rem);
		width: 100%;
	}
	.pair {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		width: min(100%, 40rem);
	}
	.side {
		flex: 1 1 0;
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		min-width: 0;
	}
	/* Blocks size to their half of the pair and to the screen's height, in one row. */
	.side :global(.place-blocks.compact) {
		--u: min(0.75px, 0.3cqi);
	}
	@media (max-height: 500px) {
		.side :global(.place-blocks.compact) {
			--u: min(0.75px, 0.3cqi, 0.06vh);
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
	.num,
	.mid {
		font-family: var(--digits);
		font-size: clamp(1.6rem, min(7cqi, 8vh), 3rem);
		font-weight: 700;
		line-height: 1;
	}
	.mid {
		color: var(--warn);
	}
	.big {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(2.4rem, 11cqi, 4rem);
		font-weight: 700;
		line-height: 1;
		text-align: center;
	}
	.say {
		margin: 0;
		font-size: clamp(1.1rem, min(5cqi, 6vh), 1.6rem);
		text-align: center;
	}
	.say::first-letter {
		text-transform: uppercase;
	}
</style>
