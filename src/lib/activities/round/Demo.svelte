<script lang="ts">
	import { answerOf, neighbours, roundTo } from '$lib/math/rounding';
	import NumberLine from '$lib/widgets/NumberLine.svelte';
	import { opSign, type RoundDemo } from './activity';

	let { widget }: { widget: RoundDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	{#if widget.type === 'line'}
		<NumberLine from={neighbours(widget.n, widget.to)[0]} step={widget.to / 10} labels="ends-mid" marks={[widget.n]} />
		<p class="big">{widget.n} → {roundTo(widget.n, widget.to)}</p>
	{:else}
		<p class="big">{widget.a} {opSign(widget.op)} {widget.b}</p>
		<p class="say">{widget.a} → {roundTo(widget.a, widget.to)} &nbsp; {widget.b} → {roundTo(widget.b, widget.to)}</p>
		<p class="big">{roundTo(widget.a, widget.to)} {opSign(widget.op)} {roundTo(widget.b, widget.to)} = {answerOf(widget)}</p>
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
	.demo :global(.number-line) {
		width: min(100%, 40rem, 130vh);
	}
	.big {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.8rem, min(9cqi, 10vh), 3.4rem);
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}
	.say {
		margin: 0;
		font-family: var(--digits);
		font-size: clamp(1.2rem, min(5cqi, 6vh), 1.8rem);
		color: var(--pencil);
		white-space: nowrap;
	}
</style>
