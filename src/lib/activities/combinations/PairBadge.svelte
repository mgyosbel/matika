<script lang="ts">
	import { findItem, type Pair, type ScenarioId } from '$lib/math/combinations';
	import { sketchCircle, sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import ItemArt from './ItemArt.svelte';

	/** Compact visual rendering of one ordered pair. For ice creams, stacks bottom then top scoop on a waffle cone. */
	let {
		scenario,
		pair,
		size = '1.75rem',
		compact = false
	}: {
		scenario: ScenarioId;
		pair: Pair;
		size?: string;
		compact?: boolean;
	} = $props();

	const first = $derived(findItem(scenario, 'first', pair[0]));
	const second = $derived(findItem(scenario, 'second', pair[1]));

	const conePaths = $derived.by(() => {
		if (scenario !== 'helado') return [];
		const styleOf = (p: typeof first.pattern) => (p === 'grid' ? 'cross-hatch' : p === 'stripes' ? 'hachure' : 'solid');
		return [
			...sketchPath('M28 54 L50 96 L72 54 Z', { seed: 7, stroke: 'var(--ink)', strokeWidth: 2.5, fill: '#e0a868', fillStyle: 'solid' }),
			...sketchPath('M35 66 L65 66 M41 78 L59 78', { seed: 8, stroke: 'var(--ink)', strokeWidth: 1.5 }),
			...sketchCircle(50, 48, 34, {
				seed: 11 + first.letter.charCodeAt(0),
				stroke: 'var(--ink)',
				strokeWidth: 2.5,
				fill: first.color,
				fillStyle: styleOf(first.pattern),
				hachureGap: 5,
				fillWeight: 2
			}),
			...sketchCircle(50, 22, 32, {
				seed: 23 + second.letter.charCodeAt(0),
				stroke: 'var(--ink)',
				strokeWidth: 2.5,
				fill: second.color,
				fillStyle: styleOf(second.pattern),
				hachureGap: 5,
				fillWeight: 2
			})
		];
	});
</script>

{#if scenario === 'helado'}
	<span class="cone-wrap" title="{first.label} abajo y {second.label} arriba">
		<svg viewBox="10 2 80 96" style:width={compact ? '2.1rem' : '2.8rem'} style:height={compact ? '2.5rem' : '3.3rem'} aria-hidden="true">
			<Sketch paths={conePaths} />
			<text x="50" y="49" text-anchor="middle" dominant-baseline="central" class="scoop-letter">{first.letter}</text>
			<text x="50" y="23" text-anchor="middle" dominant-baseline="central" class="scoop-letter">{second.letter}</text>
		</svg>
		{#if !compact}<span class="pair-label">{first.short}/{second.short}</span>{/if}
	</span>
{:else}
	<span class="pair-wrap" title="{first.label} y {second.label}">
		<ItemArt {scenario} role="first" item={first} {size} seed={3} />
		<ItemArt {scenario} role="second" item={second} {size} seed={9} />
		{#if !compact}<span class="pair-label">{first.short}+{second.short}</span>{/if}
	</span>
{/if}

<style>
	.pair-wrap,
	.cone-wrap {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.05rem;
		line-height: 1;
	}
	.pair-wrap {
		flex-direction: row;
		flex-wrap: wrap;
		gap: 0.15rem;
	}
	.pair-label {
		width: 100%;
		text-align: center;
		font-size: 0.72rem;
		font-weight: 700;
		color: var(--ink);
		white-space: nowrap;
	}
	.scoop-letter {
		font-family: var(--digits);
		font-size: 16px;
		font-weight: 800;
		fill: var(--ink);
		paint-order: stroke;
		stroke: #fff;
		stroke-width: 4px;
		stroke-linejoin: round;
	}
</style>
