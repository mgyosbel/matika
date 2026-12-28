<script lang="ts">
	import { mulDivModel, mulDivParts, twoParts } from '$lib/math/muldiv';
	import type { MulDivDemo } from './activity';
	import Bars from './Bars.svelte';
	import TwoBars from './TwoBars.svelte';

	let { widget: w }: { widget: MulDivDemo; ondone: () => void } = $props();

	const t = $derived('two' in w ? twoParts(w.two) : mulDivParts(w.story));
</script>

<div class={['demo', { wide: 'two' in w }]}>
	<p class="story">{t.statement} <strong>{t.question}</strong></p>
	{#if 'two' in w}
		<TwoBars story={w.two} reveal={!!w.reveal} />
	{:else}
		<Bars model={mulDivModel(w.story)} reveal={!!w.reveal} />
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.5rem, 2cqi, 1rem);
		width: 100%;
		max-width: 34rem;
		margin: 0 auto;
	}
	.demo :global(svg) {
		max-height: 60cqb;
	}
	.wide {
		max-width: 40rem;
	}
	.story {
		margin: 0;
		font-size: clamp(1.1rem, 4.5cqi, 1.4rem);
		line-height: 1.4;
		text-align: center;
	}
	@media (max-height: 500px) {
		.story {
			font-size: 1rem;
			line-height: 1.25;
		}
	}
</style>
