<script lang="ts">
	import { centreOf, polygonOf, reflect, type Figure, type Pt } from '$lib/math/symmetry';
	import { sketchLine, sketchPath, sketchPolygon } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { ICONS } from '$lib/widgets/icons';

	/**
	 * A figure (a shape, or an everyday picture scaled up from its 100×100 box) in a 200×200 box
	 * centred on 0. `axes` draws dashed fold lines through its middle; `folded` lays the half-folded
	 * copy over it as a dashed outline, so the halves visibly match or don't.
	 */
	let {
		figure,
		axes = [],
		folded = false,
		seed = 1,
		size = 'min(clamp(10rem, 44cqi, 20rem), 70cqb)'
	}: { figure: Figure; axes?: number[]; folded?: boolean; seed?: number; size?: string } = $props();

	const centre: Pt = $derived(figure.kind === 'shape' ? centreOf(figure.id) : [0, 0]);
	const shapePaths = $derived(
		figure.kind === 'shape'
			? sketchPolygon(polygonOf(figure.id), { seed, stroke: 'var(--ink)', strokeWidth: 3, fill: '#e8eef8', fillStyle: 'solid', roughness: 0.8 })
			: []
	);
	const iconPaths = $derived(
		figure.kind === 'icon'
			? ICONS[figure.id].flatMap((part, i) =>
					sketchPath(part.d, {
						seed: seed + i,
						stroke: 'var(--ink)',
						strokeWidth: 1.5,
						fill: part.fill,
						fillStyle: part.solid ? 'solid' : 'hachure',
						hachureGap: 4,
						fillWeight: 1,
						roughness: 0.6
					})
				)
			: []
	);
	const axisLines = $derived(
		axes.flatMap((deg, i) => {
			const [ux, uy] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
			return sketchLine(centre[0] - 105 * ux, centre[1] - 105 * uy, centre[0] + 105 * ux, centre[1] + 105 * uy, {
				seed: seed + 9 + i,
				stroke: '#d0402b',
				strokeWidth: 3,
				roughness: 0.3
			});
		})
	);
	/** The figure reflected across the first axis, as one outline. */
	const foldedPath = $derived.by(() => {
		if (!folded || !axes.length) return '';
		if (figure.kind === 'shape') {
			const q = polygonOf(figure.id).map((p) => reflect(p, centre, axes[0]));
			return `M${q.map((c) => c.join(' ')).join(' L')} Z`;
		}
		return '';
	});
	/** For pictures, the reflection is the drawing flipped across its upright or level middle. */
	const iconFlip = $derived(axes[0] === 90 ? 'scale(-1 1)' : 'scale(1 -1)');
</script>

<svg viewBox="-110 -110 220 220" style:width={size} role="img" aria-label="figura">
	{#if figure.kind === 'shape'}
		<Sketch paths={shapePaths} />
	{:else}
		<g transform="translate(-100 -100) scale(2)">
			<Sketch paths={iconPaths} />
		</g>
	{/if}
	{#if foldedPath}
		<path class="folded" d={foldedPath} />
	{:else if folded && figure.kind === 'icon'}
		<g transform="{iconFlip} translate(-100 -100) scale(2)" class="ghost">
			{#each ICONS[figure.id] as part, i (i)}
				<path d={part.d} />
			{/each}
		</g>
	{/if}
	<g class="axis"><Sketch paths={axisLines} /></g>
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	.axis :global(path) {
		stroke-dasharray: 10 8;
	}
	.folded,
	.ghost path {
		fill: none;
		stroke: #1d5fb8;
		stroke-width: 3;
		stroke-dasharray: 5 5;
	}
	.ghost path {
		stroke-width: 1.5;
	}
</style>
