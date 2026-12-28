<script lang="ts">
	import { barModel, storyParts } from '$lib/math/problems';
	import { twoStepParts } from '$lib/math/two-step';
	import type { AnyProblemsDemo } from './activity';
	import BarModel from './BarModel.svelte';
	import TwoBars from './TwoBars.svelte';

	let { widget: w }: { widget: AnyProblemsDemo; ondone: () => void } = $props();

	const t = $derived('two' in w ? twoStepParts(w.two) : storyParts(w.story));
</script>

<div class={['demo', { wide: 'two' in w }]}>
	<p class="story">{t.statement} <strong>{t.question}</strong></p>
	{#if w.bars}
		{#if 'two' in w}
			<TwoBars story={w.two} reveal={!!w.reveal} />
		{:else}
			<BarModel model={barModel(w.story, 'right')} reveal={!!w.reveal} />
		{/if}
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
	.wide {
		max-width: 40rem;
	}
	@media (max-height: 500px) {
		.wide .story {
			font-size: 1rem;
			line-height: 1.25;
		}
	}
	.story {
		margin: 0;
		font-size: clamp(1.1rem, 4.5cqi, 1.4rem);
		line-height: 1.4;
		text-align: center;
	}
</style>
