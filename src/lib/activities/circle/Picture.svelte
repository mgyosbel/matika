<script lang="ts">
	import { R, type Seg } from '$lib/math/circle';
	import { sketchCircle, sketchLine } from '$lib/theme/rough';
	import Sketch from '$lib/theme/Sketch.svelte';

	/**
	 * One hand-drawn circle of radius R in a 220×220 box, with its centre as a dot. `mark` picks what
	 * stands out, by shape and not only by colour: `line` draws the circunferencia thick, `region`
	 * fills the círculo with hatching, and a `seg` is drawn thick with a dot at each end. `cm` writes
	 * the segment's length beside it; `centre` names the centre.
	 */
	let {
		mark = 'none',
		seg,
		cm,
		centre = false,
		seed = 1,
		size = 'min(clamp(10rem, 44cqi, 20rem), 70cqb)'
	}: { mark?: 'line' | 'region' | 'none'; seg?: Seg; cm?: number; centre?: boolean; seed?: number; size?: string } = $props();

	const INK = 'var(--ink)';
	const MARK = '#d0402b';

	const ring = $derived(
		mark === 'line'
			? sketchCircle(0, 0, 2 * R, { seed, stroke: MARK, strokeWidth: 9, roughness: 0.6 })
			: mark === 'region'
				? sketchCircle(0, 0, 2 * R, {
						seed,
						stroke: INK,
						strokeWidth: 3,
						roughness: 0.6,
						fill: '#7aa7e8',
						fillStyle: 'hachure',
						hachureGap: 7,
						fillWeight: 2.5
					})
				: sketchCircle(0, 0, 2 * R, { seed, stroke: INK, strokeWidth: 3, roughness: 0.6 })
	);
	const line = $derived(seg ? sketchLine(...seg[0], ...seg[1], { seed: seed + 1, stroke: MARK, strokeWidth: 7, roughness: 0.4 }) : []);
	const label = $derived.by(() => {
		if (!seg || cm === undefined) return null;
		const [a, b] = seg;
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		// Beside the segment, on its upper side.
		let n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
		if (n[1] > 0) n = [-n[0], -n[1]];
		const at = seg[0][0] === 0 && seg[0][1] === 0 ? 0.55 : 0.5;
		const p = [a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at];
		return { x: p[0] + n[0] * 20, y: p[1] + n[1] * 20 };
	});
</script>

<svg viewBox="-110 -110 220 220" style:width={size} role="img" aria-label="circunferencia">
	<Sketch paths={ring} />
	<Sketch paths={line} />
	{#if seg}
		{#each seg as p, i (i)}
			<circle cx={p[0]} cy={p[1]} r="6" fill={MARK} />
		{/each}
	{/if}
	<circle cx="0" cy="0" r="5" fill={INK} />
	{#if centre}
		<text x="8" y="22" class="name">centro</text>
	{/if}
	{#if label}
		<text x={label.x} y={label.y} class="cm" text-anchor="middle" dominant-baseline="middle">{cm} cm</text>
	{/if}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	text {
		fill: var(--ink);
		font-family: inherit;
		paint-order: stroke;
		stroke: var(--paper, #fff);
		stroke-width: 5px;
	}
	.cm {
		font-size: 22px;
		font-weight: 700;
	}
	.name {
		font-size: 16px;
	}
</style>
