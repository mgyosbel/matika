<script lang="ts">
	import { corners, sidesOf, type CountWhat, type ShapeDraw } from '$lib/math/shapes';
	import { sketchEllipse, sketchPolygon } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';
	import { speak } from '$lib/theme/narration';

	/**
	 * One hand-drawn flat shape, scaled by its SVG viewBox. With `mark`, its sides or vertices are
	 * tap targets that get numbered as they are counted; ondone fires once all are counted.
	 */
	let {
		shape,
		seed = 1,
		fill = '#9fd4a8',
		size = 'min(clamp(11rem, 45cqi, 15rem), 60cqb)',
		mark,
		dots = false,
		solid = false,
		ondone = () => {}
	}: {
		shape: ShapeDraw;
		seed?: number;
		fill?: string;
		/** The CSS width of the picture. */
		size?: string;
		mark?: CountWhat;
		/** Show the vertices as dots (not tappable). */
		dots?: boolean;
		/** A solid fill instead of hatching, where the colour matters. */
		solid?: boolean;
		ondone?: () => void;
	} = $props();

	const R = 100;
	const pts = $derived(corners(shape).map(([x, y]) => [x * R, y * R] as [number, number]));
	const opts = $derived({ seed, stroke: 'var(--ink)', strokeWidth: 3, fill, fillStyle: solid ? 'solid' : 'hachure', hachureGap: 9, fillWeight: 1.5 });
	const paths = $derived(
		sidesOf(shape.kind)
			? sketchPolygon(pts, opts)
			: sketchEllipse(0, 0, 2 * R * shape.w, 2 * R * shape.h, opts)
	);
	const targets = $derived(
		mark === 'lados'
			? pts.map((p, i) => {
					const q = pts[(i + 1) % pts.length];
					return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as [number, number];
				})
			: mark === 'vertices'
				? pts
				: []
	);
	let order: number[] = $state([]);

	function tap(i: number) {
		if (order.includes(i)) return;
		order = [...order, i];
		speak(String(order.length));
		if (order.length === targets.length) ondone();
	}
</script>

<svg viewBox="-125 -125 250 250" style:width={size} role="img" aria-label="figura">
	<Sketch {paths} />
	{#if dots}
		{#each pts as [x, y], i (i)}
			<circle cx={x} cy={y} r="8" fill="var(--warn, #e07a2e)" />
		{/each}
	{/if}
	{#each targets as [x, y], i (i)}
		{@const n = order.indexOf(i) + 1}
		<g
			class="target"
			role="button"
			tabindex="0"
			aria-label={mark === 'lados' ? 'lado' : 'vértice'}
			onclick={() => tap(i)}
			onkeydown={(e) => e.key === 'Enter' && tap(i)}
		>
			<circle cx={x} cy={y} r="24" fill="transparent" />
			<circle cx={x} cy={y} r="15" fill={n ? '#ffe27a' : 'white'} stroke="var(--ink)" stroke-width="2.5" stroke-dasharray={n ? '' : '4 3'} />
			{#if n}<text x={x} y={y + 7} text-anchor="middle">{n}</text>{/if}
		</g>
	{/each}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	.target {
		cursor: pointer;
	}
	.target:focus:not(:focus-visible) {
		outline: none;
	}
	text {
		font-family: var(--digits);
		font-size: 20px;
		font-weight: 700;
	}
</style>
