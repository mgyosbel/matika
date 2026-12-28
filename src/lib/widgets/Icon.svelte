<script lang="ts">
	import { sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS, type IconId } from './icons';

	/** A hand-drawn picture from `icons.ts`, scaled by its viewBox to `size` (CSS). Decorative: its name goes next to it. */
	let { id, size = '2.5rem', seed = 1 }: { id: IconId; size?: string; seed?: number } = $props();

	const paths = $derived(
		ICONS[id].flatMap((part, i) =>
			sketchPath(part.d, {
				seed: seed + i,
				stroke: 'var(--ink)',
				strokeWidth: 2.5,
				fill: part.fill,
				fillStyle: part.solid ? 'solid' : 'hachure',
				hachureGap: 5,
				fillWeight: 1.5
			})
		)
	);
</script>

<svg viewBox="-4 -4 108 108" style:width={size} style:height={size} aria-hidden="true">
	<Sketch {paths} />
</svg>

<style>
	svg {
		display: inline-block;
		vertical-align: middle;
		flex: none;
	}
</style>
