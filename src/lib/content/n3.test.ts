import { describe, expect, it } from 'vitest';
import { compare } from '$lib/activities/compare/activity';
import { answerOf } from '$lib/math/compare';
import { checkInN3, CHECK_IN_SIZE, unitN3 } from './n3';

describe('unitN3', () => {
	const unit = unitN3(42);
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

	it('covers comparing, the signs, ordering both ways and the number line', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['compare', 'order', 'line', 'neighbour', 'between']));
		const cmp = practice.flatMap((s) => (s.problem.type === 'compare' ? [s.problem] : []));
		expect(cmp.some((p) => p.signs && p.a === p.b)).toBe(true);
		expect(cmp.some((p) => !p.signs)).toBe(true);
		const orders = practice.flatMap((s) => (s.problem.type === 'order' ? [s.problem] : []));
		expect(new Set(orders.map((p) => p.dir))).toEqual(new Set(['up', 'down']));
	});

	it('never asks to pick the larger of two equal numbers', () => {
		for (const s of practice) if (s.problem.type === 'compare' && !s.problem.signs) expect(s.problem.a).not.toBe(s.problem.b);
	});

	it('tells the Learner which way to order', () => {
		for (const s of practice)
			if (s.problem.type === 'order') expect(s.text).toContain(s.problem.dir === 'up' ? 'de menor a mayor' : 'de mayor a menor');
	});

	it('keeps number answers within 0–99', () => {
		for (const s of practice)
			if (s.problem.type !== 'order' && s.problem.type !== 'compare') {
				expect(answerOf(s.problem)).toBeGreaterThanOrEqual(0);
				expect(answerOf(s.problem)).toBeLessThanOrEqual(99);
			}
	});
});

describe('checkInN3', () => {
	it('mixes every problem type without repeats', () => {
		const ps = checkInN3(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(compare.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBe(5);
	});
});
