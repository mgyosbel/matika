<script lang="ts">
	import { sketchRect } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/** Hand-drawn Rough.js plaque displaying a Roman numeral (or decimal target) with optional context label (SIGLO, CAPÍTULO). */
	let {
		text,
		label,
		roman = true,
		compact = false,
		seed = 7
	}: {
		text: string;
		label?: string;
		roman?: boolean;
		compact?: boolean;
		seed?: number;
	} = $props();

	const outer = $derived(sketchRect(4, 4, 212, 102, { seed, stroke: 'var(--ink)', strokeWidth: 3, fill: '#fffdf4', fillStyle: 'solid' }));
	const inner = $derived(sketchRect(11, 11, 198, 88, { seed: seed + 1, stroke: 'var(--ink)', strokeWidth: 1.4, roughness: 0.9 }));
</script>

<div class={['plaque', { compact }]}>
	<svg class="frame" viewBox="0 0 220 110" preserveAspectRatio="none" aria-hidden="true">
		<Sketch paths={[...outer, ...inner]} />
	</svg>
	<div class="body">
		{#if label}<span class="tag">{label}</span>{/if}
		<span class={['value', { roman }]}>{text}</span>
	</div>
</div>

<style>
	.plaque {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: clamp(7.5rem, 34cqi, 13.5rem);
		min-height: clamp(4rem, 19cqb, 6.8rem);
		padding: clamp(0.6rem, 2.5cqb, 1.1rem) clamp(1rem, 4cqi, 2rem);
	}
	.plaque.compact {
		min-width: clamp(6rem, 26cqi, 10rem);
		min-height: clamp(3.3rem, 15cqb, 5rem);
		padding: 0.45rem 1rem;
	}
	.frame {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.body {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.1rem;
		line-height: 1.05;
	}
	.tag {
		font-size: clamp(0.75rem, 2.5cqi, 0.95rem);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--pencil);
		font-weight: 700;
	}
	.value {
		font-family: var(--digits);
		font-size: clamp(1.9rem, min(8cqi, 10cqb), 3.4rem);
		font-weight: 700;
		color: var(--ink);
		white-space: nowrap;
	}
	.value.roman {
		font-family: Georgia, 'Times New Roman', serif;
		letter-spacing: 0.08em;
		font-size: clamp(1.85rem, min(7.5cqi, 9.5cqb), 3.2rem);
	}
	.compact .value {
		font-size: clamp(1.5rem, min(6cqi, 8cqb), 2.4rem);
	}
	@media (max-height: 500px) {
		.plaque {
			min-width: 6.2rem;
			min-height: 3.1rem;
			padding: 0.35rem 0.9rem;
		}
		.value,
		.value.roman {
			font-size: 1.7rem;
		}
	}
</style>
