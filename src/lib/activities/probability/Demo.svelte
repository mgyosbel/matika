<script lang="ts">
	import { countsSummary } from '$lib/math/probability';
	import type { ProbabilityDemo } from './activity';
	import SourceView from './SourceView.svelte';

	let { widget }: { widget: ProbabilityDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	<SourceView source={widget.source} />
	{#if widget.caption}
		<p>{widget.caption}</p>
	{:else if widget.source.kind !== 'die'}
		<p>{countsSummary(widget.source.counts)}.</p>
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
	}
	p {
		margin: 0;
		font-size: clamp(1rem, 3.8cqi, 1.35rem);
		text-align: center;
	}
</style>
