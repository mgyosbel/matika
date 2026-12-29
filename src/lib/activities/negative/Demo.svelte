<script lang="ts">
	import { formatValue } from '$lib/math/negative';
	import type { NegativeDemo } from './activity';
	import BuildingElevator from './BuildingElevator.svelte';
	import SeaLevel from './SeaLevel.svelte';
	import SignedLine from './SignedLine.svelte';
	import Thermometer from './Thermometer.svelte';

	let { widget }: { widget: NegativeDemo; ondone: () => void } = $props();
</script>

<div class="demo">
	{#if widget.type === 'thermometer'}
		<div class="row">
			<div class="item">
				<Thermometer value={widget.value} min={widget.min} max={widget.max} step={widget.step} showValue seed={11} />
				<span class="cap">{formatValue(widget.value, 'temp')}</span>
			</div>
			{#if widget.compare !== undefined}
				<span class="cmp">{widget.value < widget.compare ? '<' : widget.value > widget.compare ? '>' : '='}</span>
				<div class="item">
					<Thermometer value={widget.compare} min={widget.min} max={widget.max} step={widget.step} showValue seed={29} />
					<span class="cap">{formatValue(widget.compare, 'temp')}</span>
				</div>
			{/if}
		</div>
	{:else if widget.type === 'sea'}
		<SeaLevel values={widget.values} min={widget.min} max={widget.max} step={widget.step} showLabels />
	{:else if widget.type === 'floor'}
		<BuildingElevator floor={widget.floor} min={widget.min} max={widget.max} showFloor />
	{:else}
		<SignedLine min={widget.min} max={widget.max} step={widget.step} marks={widget.marks ?? []} jump={widget.jump ?? null} showDirection />
	{/if}
</div>

<style>
	.demo {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.4rem, 1.8cqb, 0.9rem);
		width: 100%;
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(0.6rem, 2.5cqi, 1.6rem);
		max-width: 100%;
	}
	.item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	.cap {
		font-family: var(--digits);
		font-size: clamp(1.1rem, 3.6cqi, 1.55rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.cmp {
		font-family: var(--digits);
		font-size: clamp(1.8rem, 6cqi, 2.8rem);
		font-weight: 700;
		color: var(--ink);
	}
</style>
