import { describe, expect, it } from 'vitest';
import { placeValue } from '$lib/activities/place-value/activity';
import { answerOf } from '$lib/math/place-value';
import { checkInN2, CHECK_IN_SIZE, unitN2 } from './n2';

describe('unitN2', () => {
	const unit = unitN2(42);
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

	it('keeps every answer within 0–99', () => {
		for (const s of practice) {
			expect(answerOf(s.problem)).toBeGreaterThanOrEqual(0);
			expect(answerOf(s.problem)).toBeLessThanOrEqual(99);
		}
	});

	it('covers grouping, reading blocks, writing and reading numbers, and splitting', () => {
		expect(new Set(practice.map((s) => s.problem.type))).toEqual(new Set(['count', 'place', 'compose', 'word', 'name', 'split']));
		expect(practice.some((s) => s.problem.type === 'count' && s.problem.show === 'loose')).toBe(true);
		expect(practice.some((s) => s.problem.type === 'compose' && s.problem.parts[0] > 9)).toBe(true);
		expect(practice.some((s) => s.problem.type === 'word' && s.problem.n < 20)).toBe(true);
	});
});

describe('checkInN2', () => {
	it('mixes every problem type without repeats', () => {
		const ps = checkInN2(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(placeValue.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(5);
	});
});
