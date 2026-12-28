<script lang="ts">
	import { sketchPath } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import type { IconPart } from '$lib/widgets/icons';

	/** Hand-drawn parts inside an SVG, like `Icon.svelte` but placed by the caller. */
	let { parts, seed = 1, width = 2 }: { parts: IconPart[]; seed?: number; width?: number } = $props();

	const paths = $derived(
		parts.flatMap((part, i) =>
			sketchPath(part.d, {
				seed: seed + i,
				stroke: 'var(--ink)',
				strokeWidth: width,
				fill: part.fill,
				fillStyle: part.solid ? 'solid' : 'hachure',
				hachureGap: 4,
				fillWeight: 1.2,
				roughness: 0.6
			})
		)
	);
</script>

<Sketch {paths} />
