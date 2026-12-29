import { describe, expect, it } from 'vitest';
import { solidParts } from '$lib/activities/solid-parts/activity';
import { isPolyhedron, SOLID_PARTS_IDS, volumeOf } from '$lib/math/solid-parts';
import { CHECK_IN_SIZE, checkInG12, unitG12 } from './g12';

describe('unitG12', () => {
	const unit = unitG12(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

	it('has 4 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(4);
		for (const l of unit.lessons) {
			expect(l.steps.length, l.id).toBeGreaterThanOrEqual(8);
			expect(l.steps.length, l.id).toBeLessThanOrEqual(15);
		}
	});

	it('fades support monotonically within each Lesson from explore on', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks, l.id).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0], l.id).toBe(0);
			expect(ranks, l.id).toContain(1);
			expect(ranks, l.id).toContain(2);
		}
		expect(practice.some((s) => s.support === 'paper')).toBe(true);
	});

	it('covers count, surfaces, and volume across all 8 solids', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['count', 'surfaces', 'volume']));
		const seenSolids = new Set(practice.flatMap((s) => (s.problem.type === 'volume' ? [] : [s.problem.solid])));
		for (const id of SOLID_PARTS_IDS) {
			expect(seenSolids.has(id), id).toBe(true);
		}
	});

	it('never asks for aristas or vertices on a round solid and keeps volume stacks manageable', () => {
		for (const { problem: p } of practice) {
			if (p.type === 'count' && !isPolyhedron(p.solid)) {
				expect(p.part === 'caras' || p.part === 'superficies_curvas').toBe(true);
			}
			if (p.type === 'volume') {
				expect(volumeOf(p.l, p.w, p.h)).toBeGreaterThanOrEqual(4);
				expect(volumeOf(p.l, p.w, p.h)).toBeLessThanOrEqual(48);
			}
		}
	});

	it('never uses "cara curva" or device emoji in step texts', () => {
		const texts = unit.lessons.flatMap((l) => l.steps.map((s) => s.text));
		for (const t of texts) {
			expect(t).not.toMatch(/cara curva|caras curvas/i);
			expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
		}
	});
});

describe('checkInG12', () => {
	it('returns 8 unique mixed problems covering count, surfaces, and volume', () => {
		const ps = checkInG12(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(solidParts.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['count', 'surfaces', 'volume']));
		expect(ps.filter((p) => p.type === 'volume').length).toBeGreaterThanOrEqual(2);
	});
});
