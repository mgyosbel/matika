<script lang="ts">
	import { barModel, storyParts } from '$lib/math/problems';
	import type { ProblemsDemo } from './activity';
	import BarModel from './BarModel.svelte';

	let { widget: w }: { widget: ProblemsDemo; ondone: () => void } = $props();

	const t = $derived(storyParts(w.story));
</script>

<div class="demo">
	<p class="story">{t.statement} <strong>{t.question}</strong></p>
	{#if w.bars}
		<BarModel model={barModel(w.story, 'right')} reveal={!!w.reveal} />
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
	.story {
		margin: 0;
		font-size: clamp(1.1rem, 4.5cqi, 1.4rem);
		line-height: 1.4;
		text-align: center;
	}
</style>
