import { describe, expect, it } from 'vitest';
import {
	answerOf,
	diagnoseSolidParts,
	frontFaceOf,
	generateCount,
	generateSurfaces,
	generateVolume,
	isCorrectSolidParts,
	PART_COUNTS,
	pluralCount,
	POLYHEDRA,
	polyhedronMesh,
	ROUND_SOLIDS,
	SOLID_PARTS_IDS,
	SOLID_PARTS_MISTAKES,
	solidLabel,
	SURFACE_OPTIONS,
	totalOf,
	visibleCount,
	visibleCubesOf,
	visibleParts,
	volumeOf
} from './solid-parts';

describe('solid-parts catalog', () => {
	it('includes all 5 polyhedra and 3 round solids', () => {
		expect(POLYHEDRA).toEqual(['cubo', 'prisma-rectangular', 'prisma-triangular', 'piramide-cuadrada', 'piramide-triangular']);
		expect(ROUND_SOLIDS).toEqual(['cilindro', 'cono', 'esfera']);
		expect(SOLID_PARTS_IDS).toEqual([...POLYHEDRA, ...ROUND_SOLIDS]);
	});

	it('satisfies Euler formula (caras + vértices − aristas = 2) on every polyhedron', () => {
		for (const id of POLYHEDRA) {
			const c = PART_COUNTS[id];
			expect(c.caras + c.vertices - c.aristas, id).toBe(2);
			expect(c.superficies_curvas, id).toBe(0);
		}
	});

	it('matches known counts for every solid and never treats curved surfaces as faces', () => {
		expect(PART_COUNTS.cubo).toEqual({ caras: 6, aristas: 12, vertices: 8, superficies_curvas: 0 });
		expect(PART_COUNTS['prisma-rectangular']).toEqual({ caras: 6, aristas: 12, vertices: 8, superficies_curvas: 0 });
		expect(PART_COUNTS['prisma-triangular']).toEqual({ caras: 5, aristas: 9, vertices: 6, superficies_curvas: 0 });
		expect(PART_COUNTS['piramide-cuadrada']).toEqual({ caras: 5, aristas: 8, vertices: 5, superficies_curvas: 0 });
		expect(PART_COUNTS['piramide-triangular']).toEqual({ caras: 4, aristas: 6, vertices: 4, superficies_curvas: 0 });
		expect(PART_COUNTS.cilindro).toEqual({ caras: 2, aristas: 0, vertices: 0, superficies_curvas: 1 });
		expect(PART_COUNTS.cono).toEqual({ caras: 1, aristas: 0, vertices: 0, superficies_curvas: 1 });
		expect(PART_COUNTS.esfera).toEqual({ caras: 0, aristas: 0, vertices: 0, superficies_curvas: 1 });

		expect(totalOf('cilindro', 'caras')).toBe(2);
		expect(totalOf('cilindro', 'superficies_curvas')).toBe(1);
		expect(totalOf('esfera', 'caras')).toBe(0);
		expect(solidLabel('piramide-cuadrada')).toBe('pirámide cuadrada');
	});
});

describe('polyhedronMesh and visibility', () => {
	it('matches exact Euler vertex, edge, and face counts on every polyhedron mesh', () => {
		for (const id of POLYHEDRA) {
			const mesh = polyhedronMesh(id);
			const vp = visibleParts(id);
			expect(mesh.verts.length, `${id} verts`).toBe(PART_COUNTS[id].vertices);
			expect(mesh.faces.length, `${id} faces`).toBe(PART_COUNTS[id].caras);
			expect(vp.edges.length, `${id} edges`).toBe(PART_COUNTS[id].aristas);
		}
	});

	it('has strictly fewer visible faces and edges than total on every polyhedron, and hidden vertices except the tetrahedron', () => {
		for (const id of POLYHEDRA) {
			for (const part of ['caras', 'aristas', 'vertices'] as const) {
				const vis = visibleCount(id, part);
				const tot = totalOf(id, part);
				expect(vis, `${id} ${part}`).toBeGreaterThan(0);
				if (id === 'piramide-triangular' && part === 'vertices') {
					expect(vis, `${id} ${part}`).toBe(tot);
				} else {
					expect(vis, `${id} ${part}`).toBeLessThan(tot);
				}
			}
		}
	});

	it('gives expected oblique visible counts for cube and square pyramid', () => {
		expect(visibleCount('cubo', 'caras')).toBe(3);
		expect(visibleCount('cubo', 'aristas')).toBe(9);
		expect(visibleCount('cubo', 'vertices')).toBe(7);
		expect(visibleCount('prisma-rectangular', 'caras')).toBe(3);
		expect(visibleCount('prisma-rectangular', 'aristas')).toBe(9);
		expect(visibleCount('prisma-rectangular', 'vertices')).toBe(7);
		expect(visibleCount('piramide-cuadrada', 'caras')).toBe(2);
		expect(visibleCount('piramide-cuadrada', 'aristas')).toBe(5);
		expect(visibleCount('piramide-cuadrada', 'vertices')).toBe(4);
	});
});

describe('volume math', () => {
	it('computes volume, front face cubes, and visible outer cubes accurately', () => {
		expect(volumeOf(3, 2, 1)).toBe(6);
		expect(frontFaceOf(3, 1)).toBe(3);
		expect(visibleCubesOf(3, 2, 1)).toBe(6);

		expect(volumeOf(2, 2, 2)).toBe(8);
		expect(frontFaceOf(2, 2)).toBe(4);
		expect(visibleCubesOf(2, 2, 2)).toBe(7);

		expect(volumeOf(3, 2, 2)).toBe(12);
		expect(frontFaceOf(3, 2)).toBe(6);
		expect(visibleCubesOf(3, 2, 2)).toBe(10);

		expect(volumeOf(4, 3, 2)).toBe(24);
		expect(frontFaceOf(4, 2)).toBe(8);
		expect(visibleCubesOf(4, 3, 2)).toBe(18);
	});
});

describe('grading and diagnosed mistakes', () => {
	it('prefixes every mistake id with solid-parts:', () => {
		for (const m of SOLID_PARTS_MISTAKES) expect(m).toMatch(/^solid-parts:/);
	});

	it('diagnoses only-visible on polyhedra faces, edges, and vertices', () => {
		expect(diagnoseSolidParts({ type: 'count', solid: 'cubo', part: 'caras' }, 3)).toBe('solid-parts:only-visible');
		expect(diagnoseSolidParts({ type: 'count', solid: 'cubo', part: 'aristas' }, 9)).toBe('solid-parts:only-visible');
		expect(diagnoseSolidParts({ type: 'count', solid: 'cubo', part: 'vertices' }, 7)).toBe('solid-parts:only-visible');
		expect(diagnoseSolidParts({ type: 'count', solid: 'piramide-cuadrada', part: 'caras' }, 2)).toBe('solid-parts:only-visible');
	});

	it('diagnoses confused-part when entering the count of another polyhedron part', () => {
		expect(diagnoseSolidParts({ type: 'count', solid: 'cubo', part: 'aristas' }, 8)).toBe('solid-parts:confused-part');
		expect(diagnoseSolidParts({ type: 'count', solid: 'cubo', part: 'vertices' }, 6)).toBe('solid-parts:confused-part');
		expect(diagnoseSolidParts({ type: 'count', solid: 'piramide-cuadrada', part: 'caras' }, 8)).toBe('solid-parts:confused-part');
		// On a square pyramid, 5 matches visible edges (checked before confused-part).
		expect(diagnoseSolidParts({ type: 'count', solid: 'piramide-cuadrada', part: 'aristas' }, 5)).toBe('solid-parts:only-visible');
	});

	it('diagnoses curved-as-face on round solids and surfaces problems', () => {
		expect(answerOf({ type: 'count', solid: 'cilindro', part: 'caras' })).toBe(2);
		expect(diagnoseSolidParts({ type: 'count', solid: 'cilindro', part: 'caras' }, 3)).toBe('solid-parts:curved-as-face');
		expect(diagnoseSolidParts({ type: 'count', solid: 'cono', part: 'caras' }, 2)).toBe('solid-parts:curved-as-face');
		expect(diagnoseSolidParts({ type: 'count', solid: 'esfera', part: 'caras' }, 1)).toBe('solid-parts:curved-as-face');
		expect(diagnoseSolidParts({ type: 'count', solid: 'cilindro', part: 'superficies_curvas' }, 3)).toBe('solid-parts:curved-as-face');

		expect(answerOf({ type: 'surfaces', solid: 'cilindro' })).toBe(1);
		expect(answerOf({ type: 'surfaces', solid: 'cono' })).toBe(2);
		expect(answerOf({ type: 'surfaces', solid: 'esfera' })).toBe(3);
		expect(answerOf({ type: 'surfaces', solid: 'cubo' })).toBe(0);
		expect(diagnoseSolidParts({ type: 'surfaces', solid: 'esfera' }, 0)).toBe('solid-parts:curved-as-face');
		expect(diagnoseSolidParts({ type: 'surfaces', solid: 'cono' }, 1)).toBe('solid-parts:unknown');
	});

	it('diagnoses front-face-only and only-visible on volume problems', () => {
		const p = { type: 'volume' as const, l: 3, w: 2, h: 2 };
		expect(isCorrectSolidParts(p, 12)).toBe(true);
		expect(isCorrectSolidParts(p, 6)).toBe(false);
		expect(diagnoseSolidParts(p, 6)).toBe('solid-parts:front-face-only');
		expect(diagnoseSolidParts(p, 10)).toBe('solid-parts:only-visible');
		expect(diagnoseSolidParts(p, 9)).toBe('solid-parts:unknown');

		const flat = { type: 'volume' as const, l: 4, w: 2, h: 1 };
		expect(diagnoseSolidParts(flat, 4)).toBe('solid-parts:front-face-only');
	});

	it('never uses "cara curva" in surface option labels', () => {
		for (const label of SURFACE_OPTIONS) {
			expect(label).not.toMatch(/cara curva|caras curvas/i);
		}
	});
});

describe('generators and Spanish plural helpers', () => {
	it('generates deterministic valid problems', () => {
		expect(generateCount(11, POLYHEDRA, ['caras', 'aristas', 'vertices'])).toEqual(generateCount(11, POLYHEDRA, ['caras', 'aristas', 'vertices']));
		expect(generateSurfaces(12, ROUND_SOLIDS)).toEqual(generateSurfaces(12, ROUND_SOLIDS));
		const v = generateVolume(13, { l: [2, 4], w: [2, 3], h: [1, 3] });
		expect(v).toEqual(generateVolume(13, { l: [2, 4], w: [2, 3], h: [1, 3] }));
		expect(v.l).toBeGreaterThanOrEqual(2);
		expect(v.w).toBeGreaterThanOrEqual(2);
		expect(volumeOf(v.l, v.w, v.h)).toBeLessThanOrEqual(48);
	});

	it('formats singular and plural Spanish nouns accurately', () => {
		expect(pluralCount(1, 'cara', 'caras')).toBe('1 cara');
		expect(pluralCount(6, 'cara', 'caras')).toBe('6 caras');
		expect(pluralCount(0, 'cara', 'caras')).toBe('0 caras');
		expect(pluralCount(1, 'vértice', 'vértices')).toBe('1 vértice');
		expect(pluralCount(8, 'vértice', 'vértices')).toBe('8 vértices');
		expect(pluralCount(1, 'cubo', 'cubos')).toBe('1 cubo');
		expect(pluralCount(12, 'cubo', 'cubos')).toBe('12 cubos');
		expect(pluralCount(1, 'superficie curva', 'superficies curvas')).toBe('1 superficie curva');
		expect(pluralCount(0, 'superficie curva', 'superficies curvas')).toBe('0 superficies curvas');
	});
});
