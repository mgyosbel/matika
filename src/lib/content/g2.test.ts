import { describe, expect, it } from 'vitest';
import { shapes } from '$lib/activities/shapes/activity';
import { isTilted, OBJECTS, SHAPE_INFO } from '$lib/math/shapes';
import { checkInG2, CHECK_IN_SIZE, unitG2 } from './g2';

describe('unitG2', () => {
	const unit = unitG2(42);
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

	it('names, counts, finds the odd one out and spots shapes in objects', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['name', 'count', 'odd', 'object']));
	});

	it('shows a tilted square to name, and every shape at least once', () => {
		expect(practice.some((s) => s.problem.type === 'name' && s.problem.shape.kind === 'cuadrado' && isTilted(s.problem.shape))).toBe(true);
		const named = new Set(practice.flatMap((s) => (s.problem.type === 'name' ? [s.problem.shape.kind] : [])));
		expect(named.size).toBeGreaterThanOrEqual(6);
	});

	it('never offers as a wrong option a name that is also true of the shape', () => {
		for (const { problem: p } of practice) {
			if (p.type !== 'name' && p.type !== 'object') continue;
			const kind = p.type === 'name' ? p.shape.kind : OBJECTS[p.object].shape;
			for (const k of SHAPE_INFO[kind].alsoIs) expect(p.options).not.toContain(k);
		}
		for (const l of unit.lessons)
			for (const s of l.steps) if (s.kind === 'explore' && s.widget?.type === 'object') expect(OBJECTS[s.widget.object]).toBeDefined();
	});

	it('asks for both sides and vertices', () => {
		const whats = new Set(practice.flatMap((s) => (s.problem.type === 'count' ? [s.problem.what] : [])));
		expect(whats).toEqual(new Set(['lados', 'vertices']));
	});
});

describe('checkInG2', () => {
	it('mixes every problem type without repeats', () => {
		const ps = checkInG2(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(shapes.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBe(4);
	});
});
