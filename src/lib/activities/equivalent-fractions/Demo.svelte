<script lang="ts">
	import type { EquivalentFractionDemo } from './activity';
	import EquivBars from './EquivBars.svelte';

	let { widget }: { widget: EquivalentFractionDemo; onDone?: () => void } = $props();
</script>

<div class="demo-wrap">
	<EquivBars items={widget.items} showEquals={widget.showEquals} opLabel={widget.opLabel} maxWidth="25rem" />
	{#if widget.caption}
		<p class="caption">{widget.caption}</p>
	{/if}
</div>

<style>
	.demo-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.45rem, 2cqb, 0.9rem);
		width: 100%;
		padding: 0.25rem 0;
	}
	.caption {
		margin: 0;
		font-size: clamp(0.95rem, 3cqi, 1.15rem);
		font-weight: 700;
		text-align: center;
		color: var(--ink);
	}
</style>
