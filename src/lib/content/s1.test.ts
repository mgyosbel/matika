import { describe, expect, it } from 'vitest';
import { addition } from '$lib/activities/addition/activity';
import { answerOf } from '$lib/math/addition';
import { checkInS1, CHECK_IN_SIZE, unitS1 } from './s1';

describe('unitS1', () => {
	const unit = unitS1(42);
	const practice = unit.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));

	it('has 5 Lessons of 8–15 Steps', () => {
		expect(unit.lessons).toHaveLength(5);
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
		}
	});

	it('fades support within each Lesson, from explore to paper', () => {
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(ranks[0]).toBe(0);
			for (const r of [1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('keeps every sum within 10', () => {
		for (const s of practice) {
			expect(answerOf(s.problem)).toBeGreaterThanOrEqual(1);
			expect(answerOf(s.problem)).toBeLessThanOrEqual(10);
		}
	});

	it('goes join → count on → bonds of 10 → signs and turning round → word problems', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds[0].has('join')).toBe(true);
		expect(kinds[1].has('count-on')).toBe(true);
		expect(kinds[2]).toEqual(new Set(['bond']));
		expect(kinds[3]).toEqual(new Set(['sum', 'turn']));
		expect(kinds[4]).toEqual(new Set(['story']));
	});

	it('counts on from the bigger number when it is written second', () => {
		expect(practice.some((s) => s.problem.type === 'count-on' && s.problem.a < s.problem.b)).toBe(true);
	});
});

describe('checkInS1', () => {
	it('mixes problem types without repeats', () => {
		const ps = checkInS1(7);
		expect(ps).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(ps.map(addition.key)).size).toBe(CHECK_IN_SIZE);
		expect(new Set(ps.map((p) => p.type)).size).toBeGreaterThanOrEqual(4);
	});
});
