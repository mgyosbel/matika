<script lang="ts">
	import { sketchPolygon } from '$lib/theme/rough';
	import { buildCubeStack } from './draw';

	/**
	 * Hand-drawn oblique stack of unit cubes (largo × ancho × alto). Full layers only — no
	 * ambiguous hidden gaps. Faces use distinct fills and hatching so they read without colour.
	 */
	let {
		l,
		w,
		h,
		exploded = false,
		showDims = false,
		seed = 1,
		size = 'clamp(10rem, 48cqi, 19rem)'
	}: {
		l: number;
		w: number;
		h: number;
		exploded?: boolean;
		showDims?: boolean;
		seed?: number;
		size?: string;
	} = $props();

	const stack = $derived(buildCubeStack(l, w, h, exploded));

	const SIDE_STYLE = {
		top: { fill: '#f5f9fc', fillStyle: 'solid' as const },
		front: { fill: '#ffe27a', fillStyle: 'solid' as const },
		right: { fill: '#6ba1d1', fillStyle: 'hachure' as const, hachureGap: 6, fillWeight: 1.5 }
	};

	const ALT_FRONT = ['#ffe27a', '#c9e4c5', '#f5c7a9', '#d6c8f2'];

	const drawn = $derived.by(() =>
		stack.quads.flatMap((q, i) => {
			const baseStyle = SIDE_STYLE[q.side];
			const fill = exploded && q.side === 'front' ? { ...baseStyle, fill: ALT_FRONT[q.layer % ALT_FRONT.length] } : baseStyle;
			const backing =
				q.side === 'right'
					? sketchPolygon(q.pts, {
							fill: '#d6e6f5',
							fillStyle: 'solid',
							stroke: 'none',
							strokeWidth: 0,
							roughness: 0.35,
							seed: seed + i
						})
					: [];
			return [
				...backing,
				...sketchPolygon(q.pts, {
					...fill,
					stroke: 'none',
					strokeWidth: 0,
					roughness: 0.35,
					seed: seed + i
				}),
				...sketchPolygon(q.pts, {
					stroke: 'var(--ink)',
					strokeWidth: 2.2,
					roughness: 0.4,
					seed: seed + i
				})
			];
		})
	);
</script>

<svg viewBox={stack.viewBox} style:width={size} role="img" aria-label={`bloque de cubos de ${l} de largo, ${w} de ancho y ${h} de alto`}>
	{#each drawn as p, i (i)}
		<path d={p.d} stroke={p.stroke} stroke-width={p.strokeWidth} fill={p.fill ?? 'none'} stroke-linejoin="round" />
	{/each}

	{#if showDims}
		<text x={stack.dimL.x} y={stack.dimL.y + 8} text-anchor="middle" class="dim">{stack.dimL.value}</text>
		{#if w > 1 && !exploded}
			<text x={stack.dimW.x + 2} y={stack.dimW.y + 6} text-anchor="start" class="dim">{stack.dimW.value}</text>
		{/if}
		{#if h > 1}
			<text x={stack.dimH.x - 4} y={stack.dimH.y + 6} text-anchor="end" class="dim">{stack.dimH.value}</text>
		{/if}
	{/if}

	{#each stack.layerLabels as lb, i (i)}
		<text x={lb.x} y={lb.y + 4} text-anchor="start" class="layer">{lb.text}</text>
	{/each}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	.dim {
		font-family: var(--digits);
		font-size: 20px;
		font-weight: 700;
		fill: var(--ink);
	}
	.layer {
		font-family: var(--hand);
		font-size: 16px;
		font-weight: 700;
		fill: var(--ink);
	}
</style>
