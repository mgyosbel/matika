<script lang="ts">
	import type { SolidPart, SolidPartId } from '$lib/math/solid-parts';
	import { sketchCircle, sketchLine, sketchPath, sketchPolygon, type SketchPath } from '$lib/theme/rough';
	import { buildSolidDiagram } from './draw';

	/**
	 * Hand-drawn oblique solid (matching G3's style) with dashed hidden edges and optional
	 * colour-blind-safe part highlighting (markers, ticks, dots, labels — never colour alone).
	 */
	let {
		solid,
		highlight = null,
		showAll = false,
		seed = 1,
		size = 'clamp(10rem, 42cqi, 16rem)'
	}: {
		solid: SolidPartId;
		highlight?: SolidPart | null;
		/** When true, marks every instance of `highlight` (used in Demo and Reveal). When false, marks only one example (Guided). */
		showAll?: boolean;
		seed?: number;
		size?: string;
	} = $props();

	const BASE_FILL = '#b8dec0';
	const HIGHLIGHT_FILL = '#ffe27a';
	const HIGHLIGHT_STROKE = '#c45b00';

	const diagram = $derived(buildSolidDiagram(solid));

	const basePaths = $derived.by(() => {
		const ink = { stroke: 'var(--ink)', strokeWidth: 3.2, seed };
		const out: { path: SketchPath; dashed?: boolean; highlight?: boolean }[] = [];

		if (diagram.polyhedron) {
			diagram.faces.forEach((face, i) => {
				if (!face.seen) return;
				const markFace = highlight === 'caras' && (showAll || i === diagram.faces.findIndex((f) => f.seen));
				const fill = markFace
					? {
							stroke: 'none',
							strokeWidth: 0,
							seed: seed + i,
							fill: HIGHLIGHT_FILL,
							fillStyle: 'solid' as const
						}
					: {
							stroke: 'none',
							strokeWidth: 0,
							seed: seed + i,
							fill: BASE_FILL,
							fillStyle: 'hachure' as const,
							hachureGap: 10,
							fillWeight: 1.5
						};
				for (const p of sketchPolygon(face.pts, { ...fill, roughness: 0.5 })) {
					out.push({ path: p });
				}
			});
		} else {
			diagram.fills.forEach((fl, i) => {
				const markFace = Boolean(fl.flatFace && highlight === 'caras');
				const fill = markFace
					? {
							stroke: 'none',
							strokeWidth: 0,
							seed: seed + i,
							fill: HIGHLIGHT_FILL,
							fillStyle: 'solid' as const
						}
					: {
							stroke: 'none',
							strokeWidth: 0,
							seed: seed + i,
							fill: fl.flatFace ? '#d9eedd' : BASE_FILL,
							fillStyle: fl.flatFace ? ('solid' as const) : ('hachure' as const),
							hachureGap: 10,
							fillWeight: 1.5
						};
				for (const p of sketchPath(fl.d, { ...fill, roughness: 0.4 })) {
					out.push({ path: p });
				}
			});
		}

		diagram.edges.forEach((edge, i) => {
			const isSample =
				!showAll &&
				highlight === 'aristas' &&
				edge.a[0] === diagram.sample.edge.a[0] &&
				edge.a[1] === diagram.sample.edge.a[1] &&
				edge.b[0] === diagram.sample.edge.b[0] &&
				edge.b[1] === diagram.sample.edge.b[1];
			const markEdge = highlight === 'aristas' && (showAll || isSample);
			const opts = markEdge
				? {
						stroke: HIGHLIGHT_STROKE,
						strokeWidth: edge.seen ? 7 : 5,
						seed: seed + 20 + i,
						roughness: 0.4
					}
				: {
						...ink,
						strokeWidth: edge.seen ? 3.2 : 2.5,
						seed: seed + 20 + i,
						roughness: edge.seen ? 0.6 : 0.35
					};
			for (const p of sketchLine(edge.a[0], edge.a[1], edge.b[0], edge.b[1], opts)) {
				out.push({ path: p, dashed: !edge.seen, highlight: markEdge });
			}
		});

		diagram.arcs.forEach((arc, i) => {
			const markCurvedRim = highlight === 'caras' && !diagram.polyhedron && arc.seen;
			const opts = {
				...ink,
				strokeWidth: arc.seen ? (markCurvedRim ? 3.8 : 3.2) : 2.5,
				seed: seed + 50 + i,
				roughness: arc.seen ? 0.5 : 0.3
			};
			for (const p of sketchPath(arc.d, opts)) {
				out.push({ path: p, dashed: !arc.seen });
			}
		});

		return out;
	});

	/** Perpendicular tick marks on highlighted edges so edges stand out by shape, not colour alone. */
	function edgeTick(a: [number, number], b: [number, number]): string {
		const mx = (a[0] + b[0]) / 2;
		const my = (a[1] + b[1]) / 2;
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const len = Math.hypot(dx, dy) || 1;
		const nx = (-dy / len) * 7;
		const ny = (dx / len) * 7;
		return `M${Math.round((mx - nx) * 10) / 10} ${Math.round((my - ny) * 10) / 10} L${Math.round((mx + nx) * 10) / 10} ${Math.round((my + ny) * 10) / 10}`;
	}

	const guideLabel = $derived.by(() => {
		if (!highlight || showAll) return null;
		if (highlight === 'caras') {
			if (solid === 'esfera') return null;
			return { pt: diagram.sample.face, text: 'cara' };
		}
		if (highlight === 'aristas') {
			return { pt: diagram.sample.edge.mid, text: 'arista' };
		}
		if (highlight === 'vertices') {
			return { pt: diagram.sample.vertex, text: 'vértice' };
		}
		if (highlight === 'superficies_curvas' && diagram.sample.curved) {
			return { pt: diagram.sample.curved, text: 'curva' };
		}
		return null;
	});

	const vertexCircles = $derived.by(() => {
		if (highlight !== 'vertices' || !diagram.polyhedron) return [];
		const list = showAll ? diagram.vertices : [{ pt: diagram.sample.vertex, seen: true }];
		return list.map((v, i) => ({
			...v,
			paths: sketchCircle(v.pt[0], v.pt[1], v.seen ? 16 : 15, {
				stroke: v.seen ? HIGHLIGHT_STROKE : 'var(--ink)',
				strokeWidth: 3,
				fill: v.seen ? HIGHLIGHT_FILL : '#fff',
				fillStyle: 'solid',
				seed: seed + 90 + i,
				roughness: 0.4
			})
		}));
	});
</script>

<svg viewBox="-108 -108 216 216" style:width={size} role="img" aria-label="cuerpo geométrico">
	{#each basePaths as item, i (i)}
		<path
			d={item.path.d}
			stroke={item.path.stroke}
			stroke-width={item.path.strokeWidth}
			fill={item.path.fill ?? 'none'}
			stroke-linecap="round"
			stroke-dasharray={item.dashed ? '8 7' : undefined}
		/>
	{/each}

	{#if highlight === 'caras' && diagram.polyhedron}
		{#each diagram.faces as face, i (i)}
			{#if face.seen && (showAll || i === diagram.faces.findIndex((f) => f.seen))}
				<rect
					x={face.centre[0] - 5}
					y={face.centre[1] - 5}
					width="10"
					height="10"
					transform={`rotate(45 ${face.centre[0]} ${face.centre[1]})`}
					fill="#fff"
					stroke={HIGHLIGHT_STROKE}
					stroke-width="2.5"
				/>
			{/if}
		{/each}
	{/if}

	{#if highlight === 'caras' && !diagram.polyhedron}
		{#each diagram.fills as fl, i (i)}
			{#if fl.flatFace && fl.centre}
				<circle cx={fl.centre[0]} cy={fl.centre[1]} r="5" fill="#fff" stroke={HIGHLIGHT_STROKE} stroke-width="2.5" />
			{/if}
		{/each}
	{/if}

	{#if highlight === 'aristas' && diagram.polyhedron}
		{#each diagram.edges as edge, i (i)}
			{#if showAll || (edge.a[0] === diagram.sample.edge.a[0] && edge.a[1] === diagram.sample.edge.a[1] && edge.b[0] === diagram.sample.edge.b[0] && edge.b[1] === diagram.sample.edge.b[1])}
				<path d={edgeTick(edge.a, edge.b)} stroke="#fff" stroke-width="5" stroke-linecap="round" />
				<path d={edgeTick(edge.a, edge.b)} stroke={HIGHLIGHT_STROKE} stroke-width="2.5" stroke-linecap="round" />
			{/if}
		{/each}
	{/if}

	{#if highlight === 'superficies_curvas' && !diagram.polyhedron && diagram.sample.curved}
		{@const halfW = diagram.sample.curvedHalfW ?? 22}
		<path
			d={`M${diagram.sample.curved[0] - halfW} ${diagram.sample.curved[1]} Q${diagram.sample.curved[0]} ${diagram.sample.curved[1] + 14} ${diagram.sample.curved[0] + halfW} ${diagram.sample.curved[1]}`}
			fill="none"
			stroke={HIGHLIGHT_STROKE}
			stroke-width="5"
			stroke-dasharray="7 6"
			stroke-linecap="round"
		/>
	{/if}

	{#each vertexCircles as v, i (i)}
		{#each v.paths as p, j (`${i}-${j}`)}
			<path d={p.d} stroke={p.stroke} stroke-width={p.strokeWidth} fill={p.fill ?? 'none'} stroke-dasharray={v.seen ? undefined : '4 3'} />
		{/each}
	{/each}

	{#if guideLabel}
		{@const lx = Math.max(-68, Math.min(68, guideLabel.pt[0]))}
		{@const ly = guideLabel.pt[1] < -52 ? guideLabel.pt[1] + 29 : guideLabel.pt[1] - 24}
		<g class="badge">
			<rect x={lx - 32} y={ly - 13} width="64" height="24" rx="10" fill="#fff" stroke={HIGHLIGHT_STROKE} stroke-width="2.2" />
			<text x={lx} y={ly + 4} text-anchor="middle" fill={HIGHLIGHT_STROKE} font-size="14" font-weight="700">{guideLabel.text}</text>
		</g>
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
		font-family: var(--hand);
	}
</style>
