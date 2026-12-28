<script lang="ts">
	import { arcPath, solidParts } from '$lib/activities/solids/draw';
	import type { SolidDraw } from '$lib/math/solids';
	import { sketchLine, sketchPath, sketchPolygon, type SketchPath } from '$lib/theme/rough';

	/**
	 * One hand-drawn solid in an oblique view, scaled by its SVG viewBox. Hidden edges are dashed;
	 * with `face`, the face a face problem asks about is coloured.
	 */
	let {
		solid,
		seed = 1,
		fill = '#9fd4a8',
		size = 'clamp(10rem, 42cqi, 15rem)',
		face = false
	}: { solid: SolidDraw; seed?: number; fill?: string; size?: string; face?: boolean } = $props();

	const FACE = '#f5c542';
	type Drawn = SketchPath & { dashed?: boolean };

	const paths = $derived.by((): Drawn[] => {
		const ink = { stroke: 'var(--ink)', strokeWidth: 3.5, seed };
		const tint = (marked: boolean) =>
			marked
				? { stroke: 'none', strokeWidth: 0, seed, fill: FACE, fillStyle: 'solid' as const }
				: { stroke: 'none', strokeWidth: 0, seed, fill, fillStyle: 'hachure' as const, hachureGap: 10, fillWeight: 1.5 };
		return solidParts(solid, face).flatMap((p, i): Drawn[] => {
			const s = { ...ink, seed: seed + i };
			switch (p.type) {
				case 'poly':
					return [...sketchPolygon(p.pts, { ...tint(p.face), seed: seed + i, roughness: 0.6 }), ...sketchPolygon(p.pts, { ...s, roughness: 0.6 })];
				case 'fill':
					return sketchPath(p.d, { ...tint(p.face), seed: seed + i, roughness: 0.4 });
				case 'line':
					return sketchLine(p.a[0], p.a[1], p.b[0], p.b[1], p.dashed ? { ...s, strokeWidth: 2.5, roughness: 0.4 } : { ...s, roughness: 0.8 }).map((q) => ({
						...q,
						dashed: p.dashed
					}));
				case 'arc':
					return sketchPath(arcPath(p.c, p.rx, p.ry, p.t0, p.t1), p.dashed ? { ...s, strokeWidth: 2.5, roughness: 0.3 } : { ...s, roughness: 0.6 }).map(
						(q) => ({ ...q, dashed: p.dashed })
					);
			}
		});
	});
</script>

<svg viewBox="-115 -115 230 230" style:width={size} role="img" aria-label="cuerpo geométrico">
	{#each paths as p, i (i)}
		<path
			d={p.d}
			stroke={p.stroke}
			stroke-width={p.strokeWidth}
			fill={p.fill ?? 'none'}
			stroke-linecap="round"
			stroke-dasharray={p.dashed ? '9 8' : undefined}
		/>
	{/each}
</svg>

<style>
	svg {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
</style>
