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
				<div class="side">
					<PlaceBlocks tens={tu(n)[0]} units={tu(n)[1]} compact />
				</div>
			{/each}
		</div>
		{#if widget.signs}
			<p class="big">{widget.a} <span class="sign">{SIGNS[signOf(widget.a, widget.b)]}</span> {widget.b}</p>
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
		gap: 0.75rem;
		width: 100%;
	}
	.pair {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 1rem;
		width: min(100%, 40rem);
	}
	.side {
		flex: 1 1 0;
		display: flex;
		justify-content: center;
		min-width: 0;
	}
	.big {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(2.4rem, 11cqi, 4rem);
		font-weight: 700;
		line-height: 1;
		text-align: center;
	}
	.sign {
		color: var(--warn);
	}
	.say {
		margin: 0;
		font-size: 1.6rem;
		text-align: center;
	}
	.say::first-letter {
		text-transform: uppercase;
	}
</style>
