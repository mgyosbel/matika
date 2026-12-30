import { isPolyhedron, polyhedronMesh, projectOblique, visibleParts, type PolyhedronId, type Pt, type SolidPartId, type V3 } from '$lib/math/solid-parts';

export type FaceShape = { pts: Pt[]; seen: boolean; centre: Pt };
export type EdgeSeg = { a: Pt; b: Pt; seen: boolean; mid: Pt };
export type VertexDot = { pt: Pt; seen: boolean };
export type ArcSeg = { d: string; seen: boolean };
export type FillRegion = { d: string; flatFace?: boolean; centre?: Pt };

export type SolidDiagram = {
	polyhedron: boolean;
	faces: FaceShape[];
	fills: FillRegion[];
	edges: EdgeSeg[];
	arcs: ArcSeg[];
	vertices: VertexDot[];
	sample: {
		face: Pt;
		edge: { a: Pt; b: Pt; mid: Pt };
		vertex: Pt;
		curved?: Pt;
		curvedHalfW?: number;
	};
};

const PI = Math.PI;
const r2 = (n: number) => Math.round(n * 100) / 100;
const at = (c: Pt, rx: number, ry: number, t: number): Pt => [c[0] + rx * Math.cos(t), c[1] + ry * Math.sin(t)];

export function arcPath(c: Pt, rx: number, ry: number, t0: number, t1: number): string {
	const n = Math.max(1, Math.ceil(Math.abs(t1 - t0) / (PI * 0.9)));
	const [x0, y0] = at(c, rx, ry, t0);
	let d = `M${r2(x0)} ${r2(y0)}`;
	for (let i = 1; i <= n; i++) {
		const [x, y] = at(c, rx, ry, t0 + ((t1 - t0) * i) / n);
		d += ` A${r2(rx)} ${r2(ry)} 0 0 ${t1 > t0 ? 1 : 0} ${r2(x)} ${r2(y)}`;
	}
	return t1 - t0 >= 2 * PI - 1e-9 ? `${d} Z` : d;
}

const mapPath = (d: string, f: (p: Pt) => Pt, k: number) =>
	d.replace(/([MLA])([^MLAZ]*)/g, (_, cmd: string, args: string) => {
		const n = args.trim().split(/[ ,]+/).map(Number);
		if (cmd === 'A') {
			const [x, y] = f([n[5], n[6]]);
			return `A${r2(n[0] * k)} ${r2(n[1] * k)} 0 0 ${n[4]} ${r2(x)} ${r2(y)} `;
		}
		const [x, y] = f([n[0], n[1]]);
		return `${cmd}${r2(x)} ${r2(y)} `;
	});

const centroid = (pts: Pt[]): Pt => {
	const s = pts.reduce<Pt>((acc, p) => [acc[0] + p[0], acc[1] + p[1]], [0, 0]);
	return [s[0] / pts.length, s[1] / pts.length];
};

const midpoint = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

function buildPolyhedronDiagram(id: PolyhedronId): SolidDiagram {
	const mesh = polyhedronMesh(id);
	const vp = visibleParts(id);
	const rawPts = mesh.verts.map(projectOblique);
	const xs = rawPts.map((p) => p[0]);
	const ys = rawPts.map((p) => p[1]);
	const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
	const k = 152 / Math.max(x1 - x0, y1 - y0);
	const f = ([x, y]: Pt): Pt => [(x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k];

	const pts = rawPts.map(f);
	const faces: FaceShape[] = mesh.faces.map((faceIdx, i) => {
		const fPts = faceIdx.map((vi) => pts[vi]);
		return { pts: fPts, seen: vp.faces[i], centre: centroid(fPts) };
	});
	const edges: EdgeSeg[] = vp.edges.map((e) => ({
		a: pts[e.a],
		b: pts[e.b],
		seen: e.seen,
		mid: midpoint(pts[e.a], pts[e.b])
	}));
	const vertices: VertexDot[] = pts.map((pt, i) => ({ pt, seen: vp.vertices[i] }));

	const sampleFace = faces.find((fa) => fa.seen) ?? faces[0];
	const sampleEdge = edges.find((e) => e.seen) ?? edges[0];
	// Pick a clearly outer-top or front-right seen vertex for label readability.
	const seenVerts = vertices.filter((v) => v.seen);
	const sampleVertex = seenVerts.reduce((best, v) => (v.pt[1] < best.pt[1] ? v : best), seenVerts[0]);

	return {
		polyhedron: true,
		faces,
		fills: [],
		edges,
		arcs: [],
		vertices,
		sample: {
			face: sampleFace.centre,
			edge: { a: sampleEdge.a, b: sampleEdge.b, mid: sampleEdge.mid },
			vertex: sampleVertex.pt
		}
	};
}

/** Builds a fitted ±80 oblique diagram matching G3's visual conventions. */
export function buildSolidDiagram(id: SolidPartId): SolidDiagram {
	if (isPolyhedron(id)) return buildPolyhedronDiagram(id);

	let fills: FillRegion[] = [];
	let edges: { a: Pt; b: Pt; seen: boolean }[] = [];
	let rawArcs: { c: Pt; rx: number; ry: number; t0: number; t1: number; seen: boolean }[] = [];
	let bounds: Pt[] = [];
	let sampleFace: Pt = [0, 0];
	let sampleCurved: Pt = [0, 0];
	let sampleCurvedHalfW = 0.25;

	if (id === 'cilindro') {
		const r = 0.5;
		const ry = 0.16;
		const top = -0.58;
		const bot = 0.58;
		fills = [
			{
				d: `M${-r} ${top} L${-r} ${bot} A${r} ${ry} 0 0 0 ${r} ${bot} L${r} ${top} A${r} ${ry} 0 0 0 ${-r} ${top} Z`
			},
			{ d: arcPath([0, top], r, ry, 0, 2 * PI), flatFace: true, centre: [0, top] }
		];
		rawArcs = [
			{ c: [0, top], rx: r, ry, t0: 0, t1: 2 * PI, seen: true },
			{ c: [0, bot], rx: r, ry, t0: 0, t1: PI, seen: true },
			{ c: [0, bot], rx: r, ry, t0: PI, t1: 2 * PI, seen: false }
		];
		edges = [
			{ a: [-r, top], b: [-r, bot], seen: true },
			{ a: [r, top], b: [r, bot], seen: true }
		];
		bounds = [
			[-r, top - ry],
			[r, bot + ry]
		];
		sampleFace = [0, top];
		sampleCurved = [0, 0.08];
		sampleCurvedHalfW = r * 0.72;
	} else if (id === 'cono') {
		const r = 0.52;
		const ry = 0.16;
		const base = 0.56;
		const tip = -0.68;
		fills = [
			{
				d: `M${-r} ${base} L0 ${tip} L${r} ${base} A${r} ${ry} 0 0 1 ${-r} ${base} Z`
			},
			{ d: arcPath([0, base], r, ry, 0, 2 * PI), flatFace: true, centre: [0, base] }
		];
		rawArcs = [
			{ c: [0, base], rx: r, ry, t0: 0, t1: PI, seen: true },
			{ c: [0, base], rx: r, ry, t0: PI, t1: 2 * PI, seen: false }
		];
		edges = [
			{ a: [-r, base], b: [0, tip], seen: true },
			{ a: [r, base], b: [0, tip], seen: true }
		];
		bounds = [
			[-r, tip],
			[r, base + ry]
		];
		sampleFace = [0, base];
		sampleCurved = [0, 0.02];
		const halfAtY = ((sampleCurved[1] - tip) / (base - tip)) * r;
		sampleCurvedHalfW = halfAtY * 0.65;
	} else {
		// esfera
		const r = 0.58;
		fills = [{ d: arcPath([0, 0], r, r, 0, 2 * PI) }];
		rawArcs = [
			{ c: [0, 0], rx: r, ry: r, t0: 0, t1: 2 * PI, seen: true },
			{ c: [0, 0], rx: r, ry: 0.17, t0: 0, t1: PI, seen: true },
			{ c: [0, 0], rx: r, ry: 0.17, t0: PI, t1: 2 * PI, seen: false }
		];
		bounds = [
			[-r, -r],
			[r, r]
		];
		sampleFace = [0, 0];
		sampleCurved = [0, -0.2];
		sampleCurvedHalfW = Math.sqrt(r * r - sampleCurved[1] * sampleCurved[1]) * 0.65;
	}

	const xs = bounds.map((p) => p[0]);
	const ys = bounds.map((p) => p[1]);
	const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
	const k = 152 / Math.max(x1 - x0, y1 - y0);
	const f = ([x, y]: Pt): Pt => [(x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k];

	return {
		polyhedron: false,
		faces: [],
		fills: fills.map((fl) => ({
			d: mapPath(fl.d, f, k),
			flatFace: fl.flatFace,
			centre: fl.centre ? f(fl.centre) : undefined
		})),
		edges: edges.map((e) => {
			const a = f(e.a);
			const b = f(e.b);
			return { a, b, seen: e.seen, mid: midpoint(a, b) };
		}),
		arcs: rawArcs.map((ar) => ({
			d: arcPath(f(ar.c), ar.rx * k, ar.ry * k, ar.t0, ar.t1),
			seen: ar.seen
		})),
		vertices: [],
		sample: {
			face: f(sampleFace),
			edge: { a: f([0, 0]), b: f([0, 0]), mid: f([0, 0]) },
			vertex: f([0, 0]),
			curved: f(sampleCurved),
			curvedHalfW: r2(sampleCurvedHalfW * k)
		}
	};
}

export type CubeQuad = { pts: Pt[]; side: 'front' | 'top' | 'right'; layer: number };
export type StackGeometry = {
	quads: CubeQuad[];
	viewBox: string;
	dimL: { x: number; y: number; value: number };
	dimW: { x: number; y: number; value: number };
	dimH: { x: number; y: number; value: number };
	layerLabels: { x: number; y: number; text: string }[];
};

const STACK_C = 0.42;
const projStack = ([x, y, z]: V3): Pt => [x + STACK_C * z, -(y + STACK_C * z)];

/**
 * Full rectangular stack of l × w × h unit cubes in oblique projection, painter-ordered so
 * every visible cube face is crisp and unambiguous. When `exploded` is true, floors (if h > 1)
 * or depth rows (if h === 1) pull apart to reveal hidden cubes.
 */
export function buildCubeStack(l: number, w: number, h: number, exploded = false): StackGeometry {
	const gapY = exploded && h > 1 ? Math.max(0.55, STACK_C * w + 0.18) : 0;
	const gapZ = exploded && h === 1 && w > 1 ? 0.55 : 0;

	const rawQuads: CubeQuad[] = [];
	const allPts: Pt[] = [];

	// Painter order: back to front (z desc), bottom to top (y asc), left to right (x asc).
	for (let z = w - 1; z >= 0; z--) {
		for (let y = 0; y < h; y++) {
			for (let x = 0; x < l; x++) {
				const ox = x;
				const oy = y * (1 + gapY);
				const oz = z * (1 + gapZ);

				const p000 = projStack([ox, oy, oz]);
				const p100 = projStack([ox + 1, oy, oz]);
				const p110 = projStack([ox + 1, oy + 1, oz]);
				const p010 = projStack([ox, oy + 1, oz]);
				const p101 = projStack([ox + 1, oy, oz + 1]);
				const p111 = projStack([ox + 1, oy + 1, oz + 1]);
				const p011 = projStack([ox, oy + 1, oz + 1]);

				const layer = h > 1 ? y : z;
				rawQuads.push(
					{ pts: [p000, p100, p110, p010], side: 'front', layer },
					{ pts: [p010, p110, p111, p011], side: 'top', layer },
					{ pts: [p100, p101, p111, p110], side: 'right', layer }
				);
				allPts.push(p000, p100, p110, p010, p101, p111, p011);
			}
		}
	}

	// Dimension label anchors (in model space).
	const maxOY = (h - 1) * (1 + gapY) + 1;
	const maxOZ = (w - 1) * (1 + gapZ) + 1;
	const dimLRaw = projStack([l / 2, -0.45, 0]);
	const dimWRaw = projStack([l + 0.45, -0.15, maxOZ / 2]);
	const dimHRaw = projStack([-0.48, maxOY / 2, 0]);

	const layerLabels: { x: number; y: number; text: string }[] = [];
	if (exploded) {
		if (h > 1) {
			const labelX = l + STACK_C * maxOZ + 0.25;
			for (let y = 0; y < h; y++) {
				const [, py] = projStack([0, y * (1 + gapY) + 0.45, maxOZ * 0.5]);
				layerLabels.push({ x: labelX, y: py, text: `Piso ${y + 1}: ${l * w}` });
			}
		} else if (w > 1) {
			for (let z = 0; z < w; z++) {
				const oz = z * (1 + gapZ);
				const labelX = l + STACK_C * (oz + 1) + 0.25;
				const [, py] = projStack([0, 0.45, oz + 0.5]);
				layerLabels.push({ x: labelX, y: py, text: `Fila ${z + 1}: ${l}` });
			}
		}
	}

	// Scale so unit cube is ~36 SVG units wide, with clean padding for dimension labels.
	const S = 38;
	const scalePt = ([x, y]: Pt): Pt => [x * S, y * S];
	const quads = rawQuads.map((q) => ({ ...q, pts: q.pts.map(scalePt) }));
	const scaled = allPts.map(scalePt);
	const xs = scaled.map((p) => p[0]);
	const ys = scaled.map((p) => p[1]);

	const padLeft = 36;
	const padRight = exploded ? 96 : 42;
	const padTop = 14;
	const padBottom = 34;

	const minX = Math.min(...xs) - padLeft;
	const maxX = Math.max(...xs) + padRight;
	const minY = Math.min(...ys) - padTop;
	const maxY = Math.max(...ys) + padBottom;

	const mapLabel = (p: Pt) => ({ x: p[0] * S, y: p[1] * S });

	return {
		quads,
		viewBox: `${r2(minX)} ${r2(minY)} ${r2(maxX - minX)} ${r2(maxY - minY)}`,
		dimL: { ...mapLabel(dimLRaw), value: l },
		dimW: { ...mapLabel(dimWRaw), value: w },
		dimH: { ...mapLabel(dimHRaw), value: h },
		layerLabels: layerLabels.map((lb) => ({ ...mapLabel([lb.x, lb.y]), text: lb.text }))
	};
}
