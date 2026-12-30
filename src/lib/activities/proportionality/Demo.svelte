<script lang="ts">
	import type { ProportionalityDemo } from './activity';
	import PropVisual from './PropVisual.svelte';

	let { widget }: { widget: ProportionalityDemo; ondone?: () => void } = $props();
</script>

<div class="prop-demo">
	{#if widget.kind === 'table'}
		<PropVisual
			kind="table"
			labelA={widget.labelA}
			labelB={widget.labelB}
			rowA={widget.rowA}
			rowB={widget.rowB}
			missingIndex={widget.missingIndex}
			factorLabel={widget.factorLabel}
		/>
	{:else}
		<PropVisual
			kind="bars"
			labelA={widget.labelA}
			labelB={widget.labelB}
			givenQty={widget.givenQty}
			givenTotal={widget.givenTotal}
			targetQty={widget.targetQty}
			unit={widget.unit}
			showUnitRate={widget.showUnitRate}
		/>
	{/if}

	{#if widget.caption}
		<p class="demo-cap">{widget.caption}</p>
	{/if}
</div>

<style>
	.prop-demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.7rem;
		width: 100%;
		padding: 0.25rem;
	}
	.demo-cap {
		margin: 0;
		font-weight: 700;
		font-size: clamp(0.95rem, 2.8cqi, 1.15rem);
		color: var(--ink);
		text-align: center;
	}
</style>
