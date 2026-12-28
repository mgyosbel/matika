import { describe, expect, it } from 'vitest';
import { solids } from '$lib/activities/solids/activity';
import { faceOf, SOLID_INFO, SOLID_OBJECTS } from '$lib/math/solids';
import { SHAPE_INFO } from '$lib/math/shapes';
import { checkInG3, CHECK_IN_SIZE, unitG3 } from './g3';

describe('unitG3', () => {
	const unit = unitG3(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore on', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			expect(ranks).toContain(1);
			expect(ranks).toContain(2);
		}
	});

	it('names, rolls, surfaces, faces, objects and odd ones out', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['name', 'rolls', 'surfaces', 'face', 'object', 'odd']));
	});

	it('never offers as a wrong option a name that is also true (a cube is a prism; a square is a rectangle)', () => {
		for (const { problem: p } of practice) {
			if (p.type === 'name' || p.type === 'object') {
				const kind = p.type === 'name' ? p.solid.kind : SOLID_OBJECTS[p.object].solid;
				for (const k of SOLID_INFO[kind].alsoIs) expect(p.options).not.toContain(k);
				expect(p.options).toContain(kind);
			}
			if (p.type === 'face') {
				for (const k of SHAPE_INFO[faceOf(p.solid)].alsoIs) expect(p.options).not.toContain(k);
				expect(p.options).toContain(faceOf(p.solid));
			}
		}
	});

	it('never says "cara" for a curved surface and keeps counting for G12', () => {
		const texts = unit.lessons.flatMap((l) => l.steps.map((s) => s.text));
		for (const t of texts) {
			expect(t).not.toMatch(/cara curva|caras curvas/);
			expect(t).not.toMatch(/aristas|vértices/);
		}
	});
});

describe('checkInG3', () => {
	it('mixes the problem types without repeats', () => {
		const ps = checkInG3(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(solids.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
	});
});
