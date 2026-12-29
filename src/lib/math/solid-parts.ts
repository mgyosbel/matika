import { between, rng } from './random';

/**
 * Solid parts (G12): counting faces (caras), edges (aristas), vertices (vértices), and curved
 * surfaces of solids, plus volume by counting unit cubes in full rectangular stacks.
 * Strictly follows GLOSSARY.md: a curved surface is never a face.
 */

export const POLYHEDRA = ['cubo', 'prisma-rectangular', 'prisma-triangular', 'piramide-cuadrada', 'piramide-triangular'] as const;
export type PolyhedronId = (typeof POLYHEDRA)[number];

export const ROUND_SOLIDS = ['cilindro', 'cono', 'esfera'] as const;
export type RoundSolidId = (typeof ROUND_SOLIDS)[number];

export const SOLID_PARTS_IDS = [...POLYHEDRA, ...ROUND_SOLIDS] as const;
export type SolidPartId = (typeof SOLID_PARTS_IDS)[number];

export const SOLID_PARTS = ['caras', 'aristas', 'vertices', 'superficies_curvas'] as const;
export type SolidPart = (typeof SOLID_PARTS)[number];

export type PolyhedronPart = 'caras' | 'aristas' | 'vertices';

export type PartCounts = Record<SolidPart, number>;

export const PART_COUNTS: Record<SolidPartId, PartCounts> = {
	cubo: { caras: 6, aristas: 12, vertices: 8, superficies_curvas: 0 },
	'prisma-rectangular': { caras: 6, aristas: 12, vertices: 8, superficies_curvas: 0 },
	'prisma-triangular': { caras: 5, aristas: 9, vertices: 6, superficies_curvas: 0 },
	'piramide-cuadrada': { caras: 5, aristas: 8, vertices: 5, superficies_curvas: 0 },
	'piramide-triangular': { caras: 4, aristas: 6, vertices: 4, superficies_curvas: 0 },
	cilindro: { caras: 2, aristas: 0, vertices: 0, superficies_curvas: 1 },
	cono: { caras: 1, aristas: 0, vertices: 0, superficies_curvas: 1 },
	esfera: { caras: 0, aristas: 0, vertices: 0, superficies_curvas: 1 }
};

export const SOLID_INFO_12: Record<SolidPartId, { name: string; feminine: boolean; polyhedron: boolean }> = {
	cubo: { name: 'cubo', feminine: false, polyhedron: true },
	'prisma-rectangular': { name: 'prisma rectangular', feminine: false, polyhedron: true },
	'prisma-triangular': { name: 'prisma triangular', feminine: false, polyhedron: true },
	'piramide-cuadrada': { name: 'pirámide cuadrada', feminine: true, polyhedron: true },
	'piramide-triangular': { name: 'pirámide triangular', feminine: true, polyhedron: true },
	cilindro: { name: 'cilindro', feminine: false, polyhedron: false },
	cono: { name: 'cono', feminine: false, polyhedron: false },
	esfera: { name: 'esfera', feminine: true, polyhedron: false }
};

export const solidLabel = (id: SolidPartId): string => SOLID_INFO_12[id].name;

export const isPolyhedron = (id: SolidPartId): id is PolyhedronId => SOLID_INFO_12[id].polyhedron;

export const totalOf = (id: SolidPartId, part: SolidPart): number => PART_COUNTS[id][part];

export type V3 = [number, number, number];
export type Pt = [number, number];
export type PolyhedronMesh = { verts: V3[]; faces: number[][] };

/** Same oblique projection as G3's solids/draw.ts: x right, y up, z away from the viewer. */
export const OBLIQUE_C = 0.38;
export const projectOblique = ([x, y, z]: V3): Pt => [x + OBLIQUE_C * z, -(y + OBLIQUE_C * z)];
const VIEW: V3 = [-OBLIQUE_C, -OBLIQUE_C, 1];

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const boxMesh = (w: number, h: number, d: number): PolyhedronMesh => ({
	verts: [
		[0, 0, 0],
		[w, 0, 0],
		[w, h, 0],
		[0, h, 0],
		[0, 0, d],
		[w, 0, d],
		[w, h, d],
		[0, h, d]
	],
	faces: [
		[0, 1, 2, 3],
		[4, 5, 6, 7],
		[0, 1, 5, 4],
		[3, 2, 6, 7],
		[0, 3, 7, 4],
		[1, 2, 6, 5]
	]
});

/** 3D mesh for each polyhedron, used for both rendering and exact visibility counts. */
export function polyhedronMesh(id: PolyhedronId): PolyhedronMesh {
	switch (id) {
		case 'cubo':
			return boxMesh(1, 1, 1);
		case 'prisma-rectangular':
			return boxMesh(1.35, 0.72, 0.8);
		case 'prisma-triangular':
			return {
				verts: [
					[0, 0, 0],
					[1, 0, 0],
					[0.5, 0.85, 0],
					[0, 0, 1.3],
					[1, 0, 1.3],
					[0.5, 0.85, 1.3]
				],
				faces: [
					[0, 1, 2],
					[3, 4, 5],
					[0, 1, 4, 3],
					[1, 2, 5, 4],
					[2, 0, 3, 5]
				]
			};
		case 'piramide-cuadrada':
			return {
				verts: [
					[0, 0, 0],
					[1, 0, 0],
					[1, 0, 1],
					[0, 0, 1],
					[0.5, 1.2, 0.5]
				],
				faces: [
					[0, 1, 2, 3],
					[0, 1, 4],
					[1, 2, 4],
					[2, 3, 4],
					[3, 0, 4]
				]
			};
		case 'piramide-triangular':
			return {
				verts: [
					[0, 0, 0.2],
					[0.85, 0, 0],
					[0.95, 0, 1.0],
					[0.55, 1.15, 0.45]
				],
				faces: [
					[0, 1, 2],
					[0, 1, 3],
					[1, 2, 3],
					[2, 0, 3]
				]
			};
	}
}

export type VisibleParts = {
	faces: boolean[];
	edges: { a: number; b: number; seen: boolean }[];
	vertices: boolean[];
};

/** Computes which faces, edges, and vertices of a convex polyhedron are seen in the oblique view. */
export function visibleParts(id: PolyhedronId): VisibleParts {
	const { verts, faces } = polyhedronMesh(id);
	const centre = verts.reduce<V3>((s, v) => [s[0] + v[0] / verts.length, s[1] + v[1] / verts.length, s[2] + v[2] / verts.length], [0, 0, 0]);
	const seenFaces = faces.map((f) => {
		let n = cross(sub(verts[f[1]], verts[f[0]]), sub(verts[f[2]], verts[f[0]]));
		if (dot(n, sub(verts[f[0]], centre)) < 0) n = [-n[0], -n[1], -n[2]];
		return dot(n, VIEW) < 0;
	});
	const edgeMap = new Map<string, { a: number; b: number; seen: boolean }>();
	faces.forEach((f, i) => {
		f.forEach((a, j) => {
			const b = f[(j + 1) % f.length];
			const key = a < b ? `${a}-${b}` : `${b}-${a}`;
			const e = edgeMap.get(key) ?? { a, b, seen: false };
			e.seen ||= seenFaces[i];
			edgeMap.set(key, e);
		});
	});
	const edges = [...edgeMap.values()];
	const vertices = verts.map((_, vi) => edges.some((e) => e.seen && (e.a === vi || e.b === vi)));
	return { faces: seenFaces, edges, vertices };
}

/** Exact number of visible faces, edges, or vertices in the oblique drawing. */
export function visibleCount(id: PolyhedronId, part: PolyhedronPart): number {
	const vp = visibleParts(id);
	if (part === 'caras') return vp.faces.filter(Boolean).length;
	if (part === 'aristas') return vp.edges.filter((e) => e.seen).length;
	return vp.vertices.filter(Boolean).length;
}

/** Volume of a full rectangular stack of unit cubes (largo × ancho × alto). */
export const volumeOf = (l: number, w: number, h: number): number => l * w * h;

/** Number of unit cubes on the front vertical face (largo × alto). */
export const frontFaceOf = (l: number, h: number): number => l * h;

/** Number of unit cubes visible on the front, top, and right faces of an oblique l × w × h block. */
export const visibleCubesOf = (l: number, w: number, h: number): number => l * h + l * (w - 1) + (w - 1) * (h - 1);

/**
 * Descriptions for the `surfaces` multiple-choice problem. Every option describes a real solid
 * and strictly separates flat caras from curved surfaces.
 */
export const SURFACE_OPTIONS = ['Todas planas', '2 caras planas y 1 superficie curva', '1 cara plana y 1 superficie curva', 'Solo 1 superficie curva'] as const;

export type SolidPartsProblem =
	/** Count flat faces, edges, vertices, or curved surfaces of a solid. */
	| { type: 'count'; solid: SolidPartId; part: SolidPart }
	/** Identify the true description of a solid's flat faces and curved surfaces (SURFACE_OPTIONS index). */
	| { type: 'surfaces'; solid: SolidPartId }
	/** Count total unit cubes in a full l × w × h oblique stack. */
	| { type: 'volume'; l: number; w: number; h: number };

export const SOLID_PARTS_MISTAKES = [
	'solid-parts:only-visible',
	'solid-parts:curved-as-face',
	'solid-parts:confused-part',
	'solid-parts:front-face-only',
	'solid-parts:unknown'
] as const;
export type SolidPartsMistake = (typeof SOLID_PARTS_MISTAKES)[number];

export function surfaceAnswerOf(id: SolidPartId): number {
	if (id === 'cilindro') return 1;
	if (id === 'cono') return 2;
	if (id === 'esfera') return 3;
	return 0;
}

export function answerOf(p: SolidPartsProblem): number {
	switch (p.type) {
		case 'count':
			return totalOf(p.solid, p.part);
		case 'surfaces':
			return surfaceAnswerOf(p.solid);
		case 'volume':
			return volumeOf(p.l, p.w, p.h);
	}
}

export const isCorrectSolidParts = (p: SolidPartsProblem, answer: number): boolean => answer === answerOf(p);

export function diagnoseSolidParts(p: SolidPartsProblem, answer: number): SolidPartsMistake {
	if (isCorrectSolidParts(p, answer)) return 'solid-parts:unknown';

	if (p.type === 'volume') {
		if (p.w > 1 && answer === frontFaceOf(p.l, p.h)) return 'solid-parts:front-face-only';
		if (p.w > 1 && answer === visibleCubesOf(p.l, p.w, p.h)) return 'solid-parts:only-visible';
		return 'solid-parts:unknown';
	}

	if (p.type === 'surfaces') {
		if (!isPolyhedron(p.solid) && answer === 0) return 'solid-parts:curved-as-face';
		return 'solid-parts:unknown';
	}

	// p.type === 'count'
	if (!isPolyhedron(p.solid)) {
		const totalSurfaces = PART_COUNTS[p.solid].caras + PART_COUNTS[p.solid].superficies_curvas;
		if ((p.part === 'caras' || p.part === 'superficies_curvas') && answer === totalSurfaces) {
			return 'solid-parts:curved-as-face';
		}
		return 'solid-parts:unknown';
	}

	if (p.part === 'superficies_curvas') {
		return 'solid-parts:unknown';
	}

	// Polyhedron count for caras / aristas / vertices:
	const vis = visibleCount(p.solid, p.part);
	if (vis < totalOf(p.solid, p.part) && answer === vis) {
		return 'solid-parts:only-visible';
	}
	const otherParts = (['caras', 'aristas', 'vertices'] as const).filter((k) => k !== p.part);
	if (otherParts.some((k) => answer === PART_COUNTS[p.solid][k])) {
		return 'solid-parts:confused-part';
	}
	return 'solid-parts:unknown';
}

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

export function generateCount(seed: number, solids: readonly SolidPartId[], parts: readonly SolidPart[]): Extract<SolidPartsProblem, { type: 'count' }> {
	const r = rng(seed);
	const pairs: { solid: SolidPartId; part: SolidPart }[] = [];
	for (const solid of solids) {
		for (const part of parts) {
			if (!isPolyhedron(solid) && (part === 'aristas' || part === 'vertices')) continue;
			pairs.push({ solid, part });
		}
	}
	const chosen = pick(r, pairs.length ? pairs : [{ solid: 'cubo' as const, part: 'caras' as const }]);
	return { type: 'count', solid: chosen.solid, part: chosen.part };
}

export function generateSurfaces(seed: number, solids: readonly SolidPartId[] = SOLID_PARTS_IDS): Extract<SolidPartsProblem, { type: 'surfaces' }> {
	const r = rng(seed);
	return { type: 'surfaces', solid: pick(r, solids) };
}

export function generateVolume(
	seed: number,
	bounds: { l: [number, number]; w: [number, number]; h: [number, number] },
	maxVolume = 48
): Extract<SolidPartsProblem, { type: 'volume' }> {
	const r = rng(seed);
	for (let i = 0; i < 40; i++) {
		const l = between(r, bounds.l[0], bounds.l[1]);
		const w = between(r, bounds.w[0], bounds.w[1]);
		const h = between(r, bounds.h[0], bounds.h[1]);
		if (volumeOf(l, w, h) <= maxVolume) return { type: 'volume', l, w, h };
	}
	return { type: 'volume', l: bounds.l[0], w: bounds.w[0], h: bounds.h[0] };
}

/** Spanish singular/plural formatting: "1 cara", "6 caras", "1 vértice", "8 vértices". */
export const pluralCount = (n: number, singular: string, plural: string): string => `${n} ${n === 1 ? singular : plural}`;
